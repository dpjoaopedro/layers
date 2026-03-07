import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors, FormControl } from '@angular/forms';
import { Subscription } from 'rxjs';
import { LayerService, LayerConfig, LayerFieldConfig, LayerProfile, LayerParameterization } from '../../services/layer.service';

@Component({
    selector: 'app-layer-param',
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './layer-param.component.html',
    styleUrl: './layer-param.component.css'
})
export class LayerParamComponent implements OnInit, OnDestroy {

    // Selection state
    selectionForm: FormGroup;
    config: LayerConfig | null = null;
    configSub: Subscription | undefined;
    aggregatorFieldDef: LayerFieldConfig | null = null;
    expandedGroups: boolean[] = [];

    // Parametrization state
    paramForm: FormGroup;
    showSuccess = false;
    hasActiveParameterization = false;

    // Profiles state
    profileFilterControl: FormControl;
    isSavingProfile = false;
    newProfileNameControl: FormControl;

    // Mock data for dropdowns
    products = [
        { id: '1', name: 'NDF Commodity' },
        { id: '2', name: 'NDF Moedas' },
        { id: '3', name: 'SPOT' }
    ];

    indexers = [
        { id: '1', name: 'USDBRL' },
        { id: '2', name: 'USDCOP' },
        { id: '3', name: 'SOJA' },
        { id: '4', name: 'OURO' }
    ];

    constructor(private fb: FormBuilder, private layerService: LayerService) {
        this.selectionForm = this.fb.group({
            product: [''],
            indexer: ['']
        });

        this.paramForm = this.fb.group({
            groups: this.fb.array([])
        });

        this.profileFilterControl = this.fb.control('') as FormControl;
        this.newProfileNameControl = this.fb.control('', Validators.required) as FormControl;
    }

    ngOnInit() {
        this.configSub = this.selectionForm.valueChanges.subscribe(val => {
            const { product, indexer } = val;

            if (product && indexer) {
                const foundConfig = this.layerService.getConfig(product, indexer);
                if (foundConfig) {
                    this.config = foundConfig;
                    this.aggregatorFieldDef = foundConfig.fields.find((f: any) => f.name === foundConfig.aggregator) || null;
                    this.resetAndInitializeGroups();

                    // Check if there is an active parameterization to unlock profiles
                    const existingParam = this.layerService.getParameterization(product, indexer);
                    this.hasActiveParameterization = !!existingParam;
                } else {
                    this.config = null;
                    this.aggregatorFieldDef = null;
                    this.hasActiveParameterization = false;
                    this.clearGroups();
                }
            } else {
                this.config = null;
                this.aggregatorFieldDef = null;
                this.hasActiveParameterization = false;
                this.clearGroups();
            }
        });
    }

    ngOnDestroy() {
        if (this.configSub) {
            this.configSub.unsubscribe();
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
    }

    removeGroup(index: number) {
        this.groups.removeAt(index);
        this.expandedGroups.splice(index, 1);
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
    }

    removeRangeFromGroup(groupIndex: number, rangeIndex: number) {
        this.getRanges(groupIndex).removeAt(rangeIndex);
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

    submit() {
        if (this.paramForm.valid && this.config) {
            const rawBlocks = this.paramForm.getRawValue().groups;

            // Unlink active profile if parameters are changed manually?
            // Yes, let's keep it simple and just save the new params.
            const newParam: LayerParameterization = {
                product: this.config.product,
                indexer: this.config.indexer,
                blocks: rawBlocks,
                activeProfileId: null
            };

            this.layerService.saveParameterization(newParam);
            this.hasActiveParameterization = true;

            this.showSuccess = true;
            setTimeout(() => this.showSuccess = false, 3000);
        } else {
            this.paramForm.markAllAsTouched();
            // Automatically expand groups with invalid contents to show errors
            for (let i = 0; i < this.groups.length; i++) {
                if (this.groups.at(i).invalid) {
                    this.expandedGroups[i] = true;
                }
            }
        }
    }

    // -- Profiles Management --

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

    openSaveProfile() {
        if (this.paramForm.invalid || !this.config || !this.hasActiveParameterization) {
            this.paramForm.markAllAsTouched();
            return;
        }
        this.isSavingProfile = true;
        this.newProfileNameControl.reset();
    }

    cancelSaveProfile() {
        this.isSavingProfile = false;
    }

    confirmSaveProfile() {
        if (this.newProfileNameControl.invalid || !this.config) return;

        const name = this.newProfileNameControl.value;
        const newProfile: LayerProfile = {
            id: Date.now().toString(),
            name,
            product: this.config.product,
            indexer: this.config.indexer,
            blocks: this.paramForm.getRawValue().groups,
            isActive: false
        };

        this.layerService.saveProfile(newProfile);
        this.isSavingProfile = false;

        this.showSuccess = true;
        setTimeout(() => this.showSuccess = false, 3000);
    }

    applyProfile(profile: LayerProfile) {
        if (!profile.blocks || profile.blocks.length === 0) return;

        this.selectionForm.patchValue({
            product: profile.product,
            indexer: profile.indexer
        });

        setTimeout(() => {
            if (this.config) {
                this.clearGroups();
                profile.blocks.forEach(block => {
                    const group = this.createGroup();
                    group.patchValue({ aggregatorValue: block.aggregatorValue });
                    const rangesArray = group.get('ranges') as FormArray;
                    while (rangesArray.length > 0) rangesArray.removeAt(0);
                    block.ranges.forEach(rangeValue => {
                        const rangeGrp = this.createRangeGroup();
                        rangeGrp.patchValue(rangeValue);
                        rangesArray.push(rangeGrp);
                    });
                    this.groups.push(group);
                    this.expandedGroups.push(false);
                });
                this.layerService.activateProfile(profile.id);
                this.submit();
            }
        });
    }
}
