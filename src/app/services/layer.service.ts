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

@Injectable({
    providedIn: 'root'
})
export class LayerService {
    private configs: LayerConfig[] = [];

    constructor() { }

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

        console.log('[LayerService] Current Configs:', this.configs);
    }

    getConfig(product: string, indexer: string): LayerConfig | undefined {
        return this.configs.find(
            (c) => c.product === product && c.indexer === indexer
        );
    }
}
