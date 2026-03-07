import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';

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
        { id: 1, name: 'Produto Alpha' },
        { id: 2, name: 'Produto Beta' },
        { id: 3, name: 'Produto Gamma' }
    ];

    indexers = [
        { id: 1, name: 'Indexer X' },
        { id: 2, name: 'Indexer Y' },
        { id: 3, name: 'Indexer Z' }
    ];

    constructor(private fb: FormBuilder) {
        this.layerForm = this.fb.group({
            product: ['', Validators.required],
            indexer: ['', Validators.required],
            endpoint: ['', [Validators.required, Validators.pattern('https?://.+')]],
            aggregator: ['', Validators.required],
            fields: this.fb.array([
                this.createField('min', '', true),
                this.createField('max', '', true)
            ])
        });

        // Automatically set default aggregator if only min/max exist
        if (this.fields.length > 0) {
            this.layerForm.patchValue({ aggregator: this.fields.at(0).get('name')?.value });
        }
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
            console.log('Form payload:', this.layerForm.getRawValue());
            this.showSuccess = true;
            setTimeout(() => this.showSuccess = false, 3000);
        } else {
            this.layerForm.markAllAsTouched();
        }
    }
}
