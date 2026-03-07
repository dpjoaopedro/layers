import { Injectable } from '@angular/core';

export interface LayerFieldConfig {
    name: string;
    label: string;
    isRequired: boolean;
}

export interface LayerConfig {
    product: string;
    indexer: string;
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
    private configs: LayerConfig[] = [];
    private profiles: LayerProfile[] = [];
    private parameterizations: LayerParameterization[] = [];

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
        }
    }

    private saveToStorage() {
        if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.setItem('layer_configs', JSON.stringify(this.configs));
            localStorage.setItem('layer_profiles', JSON.stringify(this.profiles));
            localStorage.setItem('layer_parameterizations', JSON.stringify(this.parameterizations));
        }
    }

    saveConfig(config: LayerConfig) {
        // Check if config already exists for product+indexer, if so override. Otherwise push.
        const existingIndex = this.configs.findIndex(
            (c) => c.product === config.product && c.indexer === config.indexer
        );

        if (existingIndex > -1) {
            this.configs[existingIndex] = config;
        } else {
            this.configs.push(config);
        }

        this.saveToStorage();
        console.log('[LayerService] Current Configs:', this.configs);
    }

    getConfig(product: string, indexer: string): LayerConfig | undefined {
        return this.configs.find(
            (c) => c.product === product && c.indexer === indexer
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
}
