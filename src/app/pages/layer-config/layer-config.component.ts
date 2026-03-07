import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { LayerService, LayerConfig } from '../../services/layer.service';

@Component({
    selector: 'app-layer-config',
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './layer-config.component.html',
    styleUrl: './layer-config.component.css',
})
export class LayerConfigComponent {
    layerForm: FormGroup;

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
        this.layerForm = this.fb.group({
            product: ['', Validators.required],
            indexer: ['', Validators.required],
            endpoint: ['', Validators.required],
            aggregator: [''],
            fields: this.fb.array([
                this.createField('min', '', true),
                this.createField('max', '', true)
            ])
        });
    }

    get fields() {
        return this.layerForm.get('fields') as FormArray;
    }

    createField(name: string, label: string, isRequired: boolean = false): FormGroup {
        return this.fb.group({
            name: [{ value: name, disabled: isRequired }, Validators.required],
            label: [label, Validators.required],
            isRequired: [isRequired]
        });
    }

    addField() {
        this.fields.push(this.createField('', '', false));
    }

    removeFieldSafely(index: number) {
        const field = this.fields.at(index);
        if (!field.get('isRequired')?.value) {
            const fieldName = field.get('name')?.value;
            this.fields.removeAt(index);
            if (this.layerForm.get('aggregator')?.value === fieldName) {
                this.layerForm.patchValue({ aggregator: '' });
            }
        }
    }

    showSuccess = false;

    submit() {
        if (this.layerForm.valid) {
            const rawValue = this.layerForm.getRawValue();
            console.log('Form payload:', rawValue);

            // Save to shared service so Module 2 can read it
            this.layerService.saveConfig(rawValue as LayerConfig);

            this.showSuccess = true;
            setTimeout(() => this.showSuccess = false, 3000);
        } else {
            this.layerForm.markAllAsTouched();
        }
    }
}
