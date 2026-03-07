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
    label?: string;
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
        
        if (existingIndex === -1) {
            // Check if adding a new profile would exceed the 3-profile limit for this context
            const contextProfiles = this.profiles.filter(
                p => p.product === profile.product && p.indexer === profile.indexer
            );
            if (contextProfiles.length >= 3) {
                throw new Error(`Cannot create more than 3 profiles for ${profile.product} - ${profile.indexer}. Current profiles: ${contextProfiles.map(p => p.name).join(', ')}`);
            }
            this.profiles.push(profile);
        } else {
            this.profiles[existingIndex] = profile;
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

    /** Ensure the 3 default profiles exist for a (product, indexer) context.
     *  Creates Default, Alta Vol, and After Market profiles if they don't exist.
     *  Alta Vol and After Market clone Default's blocks if Default exists. */
    ensureDefaultProfiles(product: string, indexer: string): void {
        const FIXED_NAMES = this.FIXED_PROFILES; // ['Default', 'Alta Vol', 'After Market']
        
        for (const profileName of FIXED_NAMES) {
            const id = `${product}_${indexer}_${profileName}`;
            const exists = this.profiles.find(p => p.id === id);
            
            if (!exists) {
                // For Alta Vol / After Market, seed blocks from the currently applied profile
                // (or from Default if no profile is active yet)
                let blocks: LayerProfileBlock[] = [];
                if (profileName !== 'Default') {
                    const appliedProfile =
                        this.profiles.find(p => p.product === product && p.indexer === indexer && p.isActive) ??
                        this.profiles.find(p => p.id === `${product}_${indexer}_Default`);
                    if (appliedProfile?.blocks?.length) {
                        blocks = JSON.parse(JSON.stringify(appliedProfile.blocks));
                    }
                }
                
                const newProfile: LayerProfile = {
                    id,
                    name: profileName,
                    product,
                    indexer,
                    blocks,
                    isActive: false
                };
                this.profiles.push(newProfile);
            }
        }
        
        this.saveToStorage();
    }

    /** Upsert a profile by name for a given (product, indexer) context.
     *  Returns the (new or updated) profile. */
    saveProfileByName(name: string, product: string, indexer: string, blocks: LayerProfileBlock[]): LayerProfile {
        // Ensure default profiles exist first
        this.ensureDefaultProfiles(product, indexer);
        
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

    /** Copy a full parameterization (blocks + all profiles) from one (product, indexer) context
     *  to another indexer of the same product. Overwrites any existing profiles for the target context.
     *  Returns the saved parameterization. */
    copyParameterizationWithProfiles(
        sourceProduct: string,
        sourceIndexer: string,
        targetProduct: string,
        targetIndexer: string
    ): LayerParameterization {
        const sourceParam = this.getParameterization(sourceProduct, sourceIndexer);
        const sourceProfiles = this.getProfilesByContext(sourceProduct, sourceIndexer);

        // Determine active profile name from source
        const sourceActiveProfile = sourceParam?.activeProfileId
            ? sourceProfiles.find(p => p.id === sourceParam.activeProfileId)
            : sourceProfiles.find(p => p.isActive);
        const activeProfileName = sourceActiveProfile?.name ?? this.FIXED_PROFILES[0];

        // Remove existing profiles for the target context before cloning
        this.profiles = this.profiles.filter(
            p => !(p.product === targetProduct && p.indexer === targetIndexer)
        );

        // Clone each source profile into the target context
        for (const src of sourceProfiles) {
            const newId = `${targetProduct}_${targetIndexer}_${src.name}`;
            const cloned: LayerProfile = {
                id: newId,
                name: src.name,
                product: targetProduct,
                indexer: targetIndexer,
                blocks: JSON.parse(JSON.stringify(src.blocks)),
                isActive: src.name === activeProfileName
            };
            this.profiles.push(cloned);
        }

        // Build and save the parameterization for the target context
        const targetActiveProfile = this.profiles.find(
            p => p.product === targetProduct && p.indexer === targetIndexer && p.name === activeProfileName
        );
        const blocks = targetActiveProfile?.blocks ?? sourceParam?.blocks ?? [];
        const newParam: LayerParameterization = {
            product: targetProduct,
            indexer: targetIndexer,
            blocks: JSON.parse(JSON.stringify(blocks)),
            activeProfileId: targetActiveProfile?.id ?? null
        };
        this.saveParameterization(newParam);
        return newParam;
    }

    /** Find the profile by name for a context and activate it. Returns true if found. */
    applyProfileByName(name: string, product: string, indexer: string): boolean {
        const id = `${product}_${indexer}_${name}`;
        const profile = this.profiles.find(p => p.id === id);
        if (!profile) return false;
        this.activateProfile(profile.id);
        return true;
    }
    
    /** Apply a named profile to multiple indexers of a product.
     *  Only updates existing parametrizations where the profile has been created (blocks.length > 0).
     *  Returns applied count and list of skipped indexer IDs. */
    applyProfileToMultipleIndexers(profileName: string, product: string, indexerIds: string[]): { applied: number; skipped: string[] } {
        let applied = 0;
        const skipped: string[] = [];

        for (const indexerId of indexerIds) {
            const param = this.getParameterization(product, indexerId);
            if (param) {
                const contextProfileId = `${product}_${indexerId}_${profileName}`;
                const contextProfile = this.profiles.find(p => p.id === contextProfileId);
                if (contextProfile && contextProfile.blocks.length > 0) {
                    this.activateProfile(contextProfileId);
                    applied++;
                } else {
                    skipped.push(indexerId);
                }
            } else {
                skipped.push(indexerId);
            }
        }
        return { applied, skipped };
    }
}
