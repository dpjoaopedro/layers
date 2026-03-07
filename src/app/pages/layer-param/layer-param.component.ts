import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors, FormControl } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { LayerService, LayerConfig, LayerFieldConfig, LayerProfile, LayerParameterization, LayerProduct, LayerIndexer } from '../../services/layer.service';

@Component({
    selector: 'app-layer-param',
    imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
    templateUrl: './layer-param.component.html',
    styleUrl: './layer-param.component.css'
})
export class LayerParamComponent implements OnInit, OnDestroy {

    // Selection state
    selectionForm: FormGroup;
    config: LayerConfig | null = null;
    configSub: Subscription | undefined;
    routeSub: Subscription | undefined;
    aggregatorFieldDef: LayerFieldConfig | null = null;
    expandedGroups: boolean[] = [];

    // Parametrization state
    paramForm: FormGroup;
    showSuccess = false;
    hasActiveParameterization = false;

    // Profiles state
    profileFilterControl: FormControl;
    selectedProfileName: string;
    contextProfiles: LayerProfile[] = [];
    readonly FIXED_PROFILES: string[];

    // Profile view modal
    viewingProfile: LayerProfile | null = null;

    // Copy-from modal
    showCopyFromModal = false;
    copyFromSearchTerm = '';

    // Copy-between-profiles modal
    showCopyBetweenProfilesModal = false;
    copyBetweenSource: string = '';
    copyBetweenTargets: string[] = [];

    products: LayerProduct[] = [];
    indexers: LayerIndexer[] = [];

    constructor(private fb: FormBuilder, private layerService: LayerService, private router: Router, private route: ActivatedRoute) {
        this.selectionForm = this.fb.group({
            product: [''],
            indexer: ['']
        });

        this.paramForm = this.fb.group({
            groups: this.fb.array([])
        });

        this.profileFilterControl = this.fb.control('') as FormControl;
        this.FIXED_PROFILES = this.layerService.FIXED_PROFILES;
        this.selectedProfileName = this.FIXED_PROFILES[0];
    }

    get currentProduct(): string { return this.selectionForm.get('product')?.value || ''; }
    get currentIndexer(): string { return this.selectionForm.get('indexer')?.value || ''; }

    ngOnInit() {
        this.products = this.layerService.getProducts();

        // Must be subscribed before routeSub so that patchValue() triggered by query params is handled
        this.configSub = this.selectionForm.valueChanges.subscribe(val => {
            const { product, indexer } = val;

            if (product) {
                this.indexers = this.layerService.getIndexersForProduct(product);

                // Check if current indexer is still valid for this product
                const isIndexerValid = indexer && this.indexers.some(i => i.id === indexer);

                if (indexer && isIndexerValid) {

                    const foundConfig = this.layerService.getConfig(product);
                    if (foundConfig) {
                        this.config = foundConfig;
                        this.aggregatorFieldDef = foundConfig.fields.find((f: any) => f.name === foundConfig.aggregator) || null;

                        // Check if there is an active parameterization to unlock profiles
                        const existingParam = this.layerService.getParameterization(product, indexer);
                        this.hasActiveParameterization = !!existingParam;

                        // Load blocks from the active profile (or parameterization) if one exists
                        if (existingParam) {
                            const activeProfile = existingParam.activeProfileId
                                ? this.layerService.getProfilesByContext(product, indexer).find(p => p.id === existingParam.activeProfileId)
                                : null;
                            const blocksToLoad = activeProfile?.blocks?.length ? activeProfile.blocks
                                : existingParam.blocks?.length ? existingParam.blocks
                                : null;
                            if (blocksToLoad) {
                                this.populateFormFromBlocks(blocksToLoad);
                            } else {
                                this.resetAndInitializeGroups();
                            }
                        } else {
                            this.resetAndInitializeGroups();
                        }
                    } else {
                        this.config = null;
                        this.aggregatorFieldDef = null;
                        this.hasActiveParameterization = false;
                        this.clearGroups();
                    }
                    this.contextProfiles = this.layerService.getProfilesByContext(product, indexer);
                } else {
                    this.config = null;
                    this.aggregatorFieldDef = null;
                    this.hasActiveParameterization = false;
                    this.clearGroups();
                    this.contextProfiles = [];
                }
            } else {
                this.indexers = [];
                this.config = null;
                this.aggregatorFieldDef = null;
                this.hasActiveParameterization = false;
                this.clearGroups();
                this.contextProfiles = [];
            }
        });

        // Subscribe to route query params to pre-fill selection (fires synchronously — configSub must be set up first)
        this.routeSub = this.route.queryParams.subscribe(params => {
            if (params['product'] && params['indexer']) {
                this.selectionForm.patchValue({
                    product: params['product'],
                    indexer: params['indexer'],
                });
            }
        });
    }

    ngOnDestroy() {
        if (this.configSub) {
            this.configSub.unsubscribe();
        }
        if (this.routeSub) {
            this.routeSub.unsubscribe();
        }
    }

    // -- Groups management --

    get groups() {
        return this.paramForm.get('groups') as FormArray;
    }

    clearGroups() {
        while (this.groups.length !== 0) {
            this.groups.removeAt(0);
        }
        this.expandedGroups = [];
    }

    resetAndInitializeGroups() {
        this.clearGroups();
        // Start with one empty group automatically expanded
        this.addGroup();
    }

    private populateFormFromBlocks(blocks: any[]) {
        this.clearGroups();
        blocks.forEach(block => {
            const group = this.createGroup();
            group.patchValue({ aggregatorValue: block.aggregatorValue });
            const rangesArray = group.get('ranges') as FormArray;
            while (rangesArray.length > 0) rangesArray.removeAt(0);
            block.ranges.forEach((rangeValue: any) => {
                const rangeGrp = this.createRangeGroup();
                rangeGrp.patchValue(rangeValue);
                rangesArray.push(rangeGrp);
            });
            this.groups.push(group);
            this.expandedGroups.push(false);
        });
    }

    createGroup(): FormGroup {
        // Find if aggregator is required based on its definition
        const aggValidators = this.aggregatorFieldDef && this.aggregatorFieldDef.isRequired ? [Validators.required] : [];

        return this.fb.group({
            aggregatorValue: ['', aggValidators],
            ranges: this.fb.array([this.createRangeGroup()], { validators: this.overlapValidator })
        });
    }

    addGroup() {
        this.groups.push(this.createGroup());
        this.expandedGroups.push(true); // new groups are expanded by default
        if (this.hasActiveParameterization) this.paramForm.markAsDirty();
    }

    removeGroup(index: number) {
        this.groups.removeAt(index);
        this.expandedGroups.splice(index, 1);
        if (this.hasActiveParameterization) this.paramForm.markAsDirty();
    }

    toggleGroup(index: number) {
        this.expandedGroups[index] = !this.expandedGroups[index];
    }

    // -- Ranges management inside a group --

    getRanges(groupIndex: number): FormArray {
        return this.groups.at(groupIndex).get('ranges') as FormArray;
    }

    createRangeGroup(): FormGroup {
        if (!this.config) return this.fb.group({});

        const group: any = {};
        this.config.fields.forEach((field: any) => {
            // Include everything if there's no aggregator. Otherwise exclude the aggregator field from inner ranges.
            if (!this.config!.aggregator || field.name !== this.config!.aggregator) {
                const validators = field.isRequired ? [Validators.required] : [];
                group[field.name] = ['', validators];
            }
        });
        return this.fb.group(group);
    }

    addRangeToGroup(groupIndex: number) {
        this.getRanges(groupIndex).push(this.createRangeGroup());
        if (this.hasActiveParameterization) this.paramForm.markAsDirty();
    }

    removeRangeFromGroup(groupIndex: number, rangeIndex: number) {
        this.getRanges(groupIndex).removeAt(rangeIndex);
        if (this.hasActiveParameterization) this.paramForm.markAsDirty();
    }

    copyRangesToAllGroups(sourceGroupIndex: number) {
        const sourceRanges = this.getRanges(sourceGroupIndex).getRawValue();
        for (let g = 0; g < this.groups.length; g++) {
            if (g === sourceGroupIndex) continue;
            const targetRanges = this.getRanges(g);
            while (targetRanges.length > 0) targetRanges.removeAt(0);
            sourceRanges.forEach((rangeValue: any) => {
                const rangeGrp = this.createRangeGroup();
                rangeGrp.patchValue(rangeValue);
                targetRanges.push(rangeGrp);
            });
        }
        if (this.hasActiveParameterization) this.paramForm.markAsDirty();
    }

    // Custom validator to check for min/max overlapping within a group's ranges
    overlapValidator(control: AbstractControl): ValidationErrors | null {
        const rangesArr = control as FormArray;
        const values = rangesArr.value as any[];

        if (!values || values.length < 2) return null;

        for (let i = 0; i < values.length; i++) {
            let minA = parseFloat(values[i].min);
            let maxA = parseFloat(values[i].max);

            if (isNaN(minA) || isNaN(maxA)) continue;

            for (let j = i + 1; j < values.length; j++) {
                let minB = parseFloat(values[j].min);
                let maxB = parseFloat(values[j].max);

                if (isNaN(minB) || isNaN(maxB)) continue;

                // Overlap condition
                if (minA <= maxB && maxA >= minB) {
                    return { overlap: true, overlapIndexes: [i, j] };
                }
            }
        }
        return null;
    }

    submit(activeProfileId: string | null = null) {
        if (this.paramForm.valid && this.config) {
            const rawBlocks = this.paramForm.getRawValue().groups;
            const indexer = this.selectionForm.get('indexer')?.value;
            const product = this.config.product;
            const isFirstSave = !this.hasActiveParameterization;

            if (isFirstSave) {
                // First save: create Default profile with the current blocks, then create
                // Alta Vol and After Market (cloning Default's blocks), and activate Default.
                const defaultProfile = this.layerService.saveProfileByName('Default', product, indexer, rawBlocks);
                this.layerService.ensureDefaultProfiles(product, indexer);
                this.layerService.activateProfile(defaultProfile.id);
                activeProfileId = defaultProfile.id;
            }

            const newParam: LayerParameterization = {
                product: product,
                indexer: indexer,
                blocks: rawBlocks,
                activeProfileId: activeProfileId
            };

            this.layerService.saveParameterization(newParam);
            this.hasActiveParameterization = true;
            this.paramForm.markAsPristine();

            if (isFirstSave) {
                this.refreshContextProfiles();
            }

            this.showSuccess = true;
            setTimeout(() => this.showSuccess = false, 3000);
        } else {
            this.paramForm.markAllAsTouched();
            for (let i = 0; i < this.groups.length; i++) {
                if (this.groups.at(i).invalid) {
                    this.expandedGroups[i] = true;
                }
            }
        }
    }

    // -- Profiles Management --

    get productsWithIndexers(): LayerProduct[] {
        return this.layerService.getProducts().filter(
            p => this.layerService.getIndexersForProduct(p.id).length > 0
        );
    }

    get filteredLayers() {
        const term = (this.profileFilterControl.value || '').toLowerCase();

        return this.layerService.getAllParameterizations().filter(param => {
            const prodName = this.getProductName(param.product).toLowerCase();
            const indName = this.getIndexerName(param.indexer).toLowerCase();
            return prodName.includes(term) || indName.includes(term);
        }).map(param => {
            return {
                ...param,
                profiles: this.layerService.getProfilesByContext(param.product, param.indexer)
            };
        });
    }

    getProductName(id: string): string {
        return this.products.find(p => p.id === id)?.name || id;
    }

    getIndexerName(id: string): string {
        return this.indexers.find(i => i.id === id)?.name || id;
    }

    refreshContextProfiles() {
        const { product, indexer } = this.selectionForm.value;
        if (product && indexer) {
            this.contextProfiles = this.layerService.getProfilesByContext(product, indexer);
        }
    }

    createProfile(profile: LayerProfile) {
        if (!this.config) return;
        const indexer = this.selectionForm.get('indexer')?.value;
        const rawBlocks = this.paramForm.getRawValue().groups;
        this.layerService.saveProfileByName(profile.name, profile.product, indexer, rawBlocks);
        this.refreshContextProfiles();
    }

    saveActiveProfile(profile: LayerProfile) {
        if (!this.config || this.paramForm.invalid) {
            this.paramForm.markAllAsTouched();
            for (let i = 0; i < this.groups.length; i++) {
                if (this.groups.at(i).invalid) this.expandedGroups[i] = true;
            }
            return;
        }
        const rawBlocks = this.paramForm.getRawValue().groups;
        this.layerService.saveProfileByName(profile.name, profile.product, profile.indexer, rawBlocks);
        const newParam: LayerParameterization = {
            product: profile.product,
            indexer: profile.indexer,
            blocks: rawBlocks,
            activeProfileId: profile.id
        };
        this.layerService.saveParameterization(newParam);
        this.paramForm.markAsPristine();
        this.refreshContextProfiles();
        this.showSuccess = true;
        setTimeout(() => this.showSuccess = false, 3000);
    }

    applyProfile(profile: LayerProfile) {
        if (!profile.blocks || profile.blocks.length === 0) return;
        if (!this.config) return;

        this.populateFormFromBlocks(profile.blocks);
        this.layerService.activateProfile(profile.id);
        this.submit(profile.id);
        this.refreshContextProfiles();
    }

    viewProfile(profile: LayerProfile) {
        if (profile.blocks && profile.blocks.length > 0) {
            this.viewingProfile = profile;
        }
    }

    closeViewProfile() {
        this.viewingProfile = null;
    }

    // --- Copy-from modal ---

    get copyFromCandidates(): LayerParameterization[] {
        const currentProduct = this.selectionForm.get('product')?.value;
        const currentIndexer = this.selectionForm.get('indexer')?.value;
        return this.layerService.getAllParameterizations().filter(
            p => p.product === currentProduct && p.indexer !== currentIndexer && p.blocks?.length > 0
        );
    }

    get filteredCopyFromCandidates(): LayerParameterization[] {
        const term = this.copyFromSearchTerm.toLowerCase();
        if (!term) return this.copyFromCandidates;
        return this.copyFromCandidates.filter(p => {
            const indName = this.getIndexerName(p.indexer).toLowerCase();
            return indName.includes(term);
        });
    }

    openCopyFromModal() {
        this.copyFromSearchTerm = '';
        this.showCopyFromModal = true;
    }

    closeCopyFromModal() {
        this.showCopyFromModal = false;
    }

    applyCopyFrom(source: LayerParameterization) {
        const currentProduct = this.selectionForm.get('product')?.value;
        const currentIndexer = this.selectionForm.get('indexer')?.value;
        if (!currentProduct || !currentIndexer) return;

        const newParam = this.layerService.copyParameterizationWithProfiles(
            source.product, source.indexer, currentProduct, currentIndexer
        );

        this.hasActiveParameterization = true;
        this.refreshContextProfiles();

        const blocksToLoad = newParam.blocks?.length ? newParam.blocks : source.blocks;
        if (blocksToLoad?.length) {
            this.populateFormFromBlocks(blocksToLoad);
        }
        this.paramForm.markAsPristine();
        this.closeCopyFromModal();
    }

    // --- Copy-between-profiles modal ---

    get copyBetweenSourceProfiles(): LayerProfile[] {
        return this.contextProfiles.filter(p => p.blocks && p.blocks.length > 0);
    }

    get copyBetweenTargetProfiles(): LayerProfile[] {
        return this.contextProfiles.filter(p => p.name !== this.copyBetweenSource);
    }

    openCopyBetweenProfilesModal() {
        const withBlocks = this.contextProfiles.filter(p => p.blocks && p.blocks.length > 0);
        this.copyBetweenSource = withBlocks.length > 0 ? withBlocks[0].name : '';
        this.copyBetweenTargets = this.contextProfiles
            .filter(p => p.name !== this.copyBetweenSource)
            .map(p => p.name);
        this.showCopyBetweenProfilesModal = true;
    }

    closeCopyBetweenProfilesModal() {
        this.showCopyBetweenProfilesModal = false;
    }

    onCopyBetweenSourceChange() {
        this.copyBetweenTargets = this.contextProfiles
            .filter(p => p.name !== this.copyBetweenSource)
            .map(p => p.name);
    }

    toggleCopyBetweenTarget(name: string) {
        const idx = this.copyBetweenTargets.indexOf(name);
        if (idx === -1) {
            this.copyBetweenTargets.push(name);
        } else {
            this.copyBetweenTargets.splice(idx, 1);
        }
    }

    applyCopyBetweenProfiles() {
        if (!this.copyBetweenSource || this.copyBetweenTargets.length === 0) return;
        const product = this.currentProduct;
        const indexer = this.currentIndexer;
        const sourceProfile = this.contextProfiles.find(p => p.name === this.copyBetweenSource);
        if (!sourceProfile || !sourceProfile.blocks.length) return;

        for (const targetName of this.copyBetweenTargets) {
            this.layerService.saveProfileByName(targetName, product, indexer, JSON.parse(JSON.stringify(sourceProfile.blocks)));
        }
        this.refreshContextProfiles();

        // If the currently active profile is one of the targets, reload the form
        const activeProfile = this.contextProfiles.find(p => p.isActive);
        if (activeProfile && this.copyBetweenTargets.includes(activeProfile.name)) {
            const updated = this.contextProfiles.find(p => p.name === activeProfile.name);
            if (updated?.blocks.length) {
                this.populateFormFromBlocks(updated.blocks);
                this.paramForm.markAsDirty();
            }
        }

        this.closeCopyBetweenProfilesModal();
        this.showSuccess = true;
        setTimeout(() => this.showSuccess = false, 3000);
    }

    // --- Navigation ---
    goBack() {
        this.router.navigate(['/parametrizacoes']);
    }
}
