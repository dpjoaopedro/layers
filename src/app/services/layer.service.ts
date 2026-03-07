import { Injectable } from '@angular/core';

export interface LayerProduct {
    id: string;
    name: string;
}

export interface LayerIndexer {
    id: string;
    name: string;
}

export interface LayerProductIndexer {
    productId: string;
    indexerId: string;
}

export interface LayerFieldConfig {
    name: string;
    label: string;
    isRequired: boolean;
}

export interface LayerConfig {
    product: string;
    endpoint: string;
    aggregator: string;
    fields: LayerFieldConfig[];
}

export interface LayerProfileBlock {
    aggregatorValue: string;
    ranges: any[];
}

export interface LayerProfile {
    id: string;
    name: string;
    product: string;
    indexer: string;
    blocks: LayerProfileBlock[];
    isActive: boolean;
}

export interface LayerParameterization {
    product: string;
    indexer: string;
    blocks: LayerProfileBlock[];
    activeProfileId: string | null;
}

@Injectable({
    providedIn: 'root'
})
export class LayerService {
    readonly FIXED_PROFILES = ['Default', 'Alta Vol', 'After Market'];
    private configs: LayerConfig[] = [];
    private profiles: LayerProfile[] = [];
    private parameterizations: LayerParameterization[] = [];

    private products: LayerProduct[] = [
        { id: '1', name: 'NDF Commodity' },
        { id: '2', name: 'NDF Moedas' },
        { id: '3', name: 'SPOT' }
    ];
    private indexers: LayerIndexer[] = [
        { id: '1', name: 'USDBRL' },
        { id: '2', name: 'USDCOP' },
        { id: '3', name: 'SOJA' },
        { id: '4', name: 'OURO' }
    ];
    private productIndexers: LayerProductIndexer[] = [];

    constructor() {
        this.loadFromStorage();
    }

    private loadFromStorage() {
        if (typeof window !== 'undefined' && window.localStorage) {
            const storedConfigs = localStorage.getItem('layer_configs');
            if (storedConfigs) this.configs = JSON.parse(storedConfigs);

            const storedProfiles = localStorage.getItem('layer_profiles');
            if (storedProfiles) this.profiles = JSON.parse(storedProfiles);

            const storedParams = localStorage.getItem('layer_parameterizations');
            if (storedParams) this.parameterizations = JSON.parse(storedParams);

            const storedProducts = localStorage.getItem('layer_products');
            if (storedProducts) this.products = JSON.parse(storedProducts);

            const storedIndexers = localStorage.getItem('layer_indexers');
            if (storedIndexers) this.indexers = JSON.parse(storedIndexers);

            const storedProductIndexers = localStorage.getItem('layer_product_indexers');
            if (storedProductIndexers) this.productIndexers = JSON.parse(storedProductIndexers);
        }
    }

    private saveToStorage() {
        if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.setItem('layer_configs', JSON.stringify(this.configs));
            localStorage.setItem('layer_profiles', JSON.stringify(this.profiles));
            localStorage.setItem('layer_parameterizations', JSON.stringify(this.parameterizations));
            localStorage.setItem('layer_products', JSON.stringify(this.products));
            localStorage.setItem('layer_indexers', JSON.stringify(this.indexers));
            localStorage.setItem('layer_product_indexers', JSON.stringify(this.productIndexers));
        }
    }

    saveConfig(config: LayerConfig) {
        // Check if config already exists for product, if so override. Otherwise push.
        const existingIndex = this.configs.findIndex(
            (c) => c.product === config.product
        );

        if (existingIndex > -1) {
            this.configs[existingIndex] = config;
        } else {
            this.configs.push(config);
        }

        this.saveToStorage();
        console.log('[LayerService] Current Configs:', this.configs);
    }

    getConfig(product: string): LayerConfig | undefined {
        return this.configs.find(
            (c) => c.product === product
        );
    }

    saveProfile(profile: LayerProfile) {
        const existingIndex = this.profiles.findIndex(p => p.id === profile.id);
        if (existingIndex > -1) {
            this.profiles[existingIndex] = profile;
        } else {
            this.profiles.push(profile);
        }
        this.saveToStorage();
        console.log('[LayerService] Current Profiles:', this.profiles);
    }

    getProfiles(): LayerProfile[] {
        return this.profiles;
    }

    getProfilesByContext(product: string, indexer: string): LayerProfile[] {
        return this.profiles.filter(p => p.product === product && p.indexer === indexer);
    }

    activateProfile(profileId: string) {
        const profileToActivate = this.profiles.find(p => p.id === profileId);
        if (profileToActivate) {
            this.profiles.forEach(p => {
                if (p.product === profileToActivate.product && p.indexer === profileToActivate.indexer) {
                    p.isActive = false;
                }
            });
            profileToActivate.isActive = true;

            // Also link the active profile to the parameterization if it exists
            const param = this.getParameterization(profileToActivate.product, profileToActivate.indexer);
            if (param) {
                param.activeProfileId = profileToActivate.id;
                param.blocks = JSON.parse(JSON.stringify(profileToActivate.blocks));
            }
            this.saveToStorage();
        }
    }

    // -- Parameterizations --

    saveParameterization(param: LayerParameterization) {
        const existingIndex = this.parameterizations.findIndex(
            (p) => p.product === param.product && p.indexer === param.indexer
        );

        if (existingIndex > -1) {
            this.parameterizations[existingIndex] = param;
        } else {
            this.parameterizations.push(param);
        }
        this.saveToStorage();
        console.log('[LayerService] Current Parameterizations:', this.parameterizations);
    }

    getParameterization(product: string, indexer: string): LayerParameterization | undefined {
        return this.parameterizations.find(
            (p) => p.product === product && p.indexer === indexer
        );
    }

    getAllParameterizations(): LayerParameterization[] {
        return this.parameterizations;
    }

    // -- Products and Indexers --

    getProducts(): LayerProduct[] {
        return this.products;
    }

    getIndexers(): LayerIndexer[] {
        return this.indexers;
    }

    getProductIndexers(): LayerProductIndexer[] {
        return this.productIndexers;
    }

    addProduct(product: LayerProduct) {
        if (!this.products.find(p => p.id === product.id)) {
            this.products.push(product);
            this.saveToStorage();
        }
    }

    addIndexer(indexer: LayerIndexer) {
        if (!this.indexers.find(i => i.id === indexer.id)) {
            this.indexers.push(indexer);
            this.saveToStorage();
        }
    }

    linkProductIndexer(productId: string, indexerId: string) {
        if (!this.productIndexers.find(pi => pi.productId === productId && pi.indexerId === indexerId)) {
            this.productIndexers.push({ productId, indexerId });
            this.saveToStorage();
        }
    }

    getIndexersForProduct(productId: string): LayerIndexer[] {
        const linkedIndexerIds = this.productIndexers
            .filter(pi => pi.productId === productId)
            .map(pi => pi.indexerId);
        return this.indexers.filter(i => linkedIndexerIds.includes(i.id));
    }

    // -- Fixed-profile helpers --

    /** Upsert a profile by name for a given (product, indexer) context.
     *  Returns the (new or updated) profile. */
    saveProfileByName(name: string, product: string, indexer: string, blocks: LayerProfileBlock[]): LayerProfile {
        const id = `${product}_${indexer}_${name}`;
        const existing = this.profiles.find(p => p.id === id);
        if (existing) {
            existing.blocks = blocks;
            this.saveToStorage();
            return existing;
        }
        const newProfile: LayerProfile = { id, name, product, indexer, blocks, isActive: false };
        this.profiles.push(newProfile);
        this.saveToStorage();
        return newProfile;
    }

    /** Find the profile by name for a context and activate it. Returns true if found. */
    applyProfileByName(name: string, product: string, indexer: string): boolean {
        const id = `${product}_${indexer}_${name}`;
        const profile = this.profiles.find(p => p.id === id);
        if (!profile) return false;
        this.activateProfile(profile.id);
        return true;
    }
}
