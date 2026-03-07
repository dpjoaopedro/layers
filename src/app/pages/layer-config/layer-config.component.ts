import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { LayerService, LayerConfig, LayerProduct, LayerIndexer, LayerProductIndexer } from '../../services/layer.service';
import { LayerCadastrosComponent } from '../layer-cadastros/layer-cadastros.component';

@Component({
    selector: 'app-layer-config',
    imports: [CommonModule, ReactiveFormsModule, LayerCadastrosComponent],
    templateUrl: './layer-config.component.html',
    styleUrl: './layer-config.component.css',
})
export class LayerConfigComponent implements OnInit {
    activeSubTab: 'cadastro' | 'config' = 'cadastro';
    layerForm: FormGroup;

    products: LayerProduct[] = [];
    indexers: LayerIndexer[] = [];
    productIndexers: LayerProductIndexer[] = [];

    constructor(private fb: FormBuilder, private layerService: LayerService) {
        this.layerForm = this.fb.group({
            product: ['', Validators.required],
            endpoint: ['', Validators.required],
            aggregator: [''],
            fields: this.fb.array([
                this.createField('min', '', true),
                this.createField('max', '', true)
            ])
        });
    }

    ngOnInit() {
        this.loadData();
    }

    loadData() {
        this.products = this.layerService.getProducts();
        this.indexers = this.layerService.getIndexers();
        this.productIndexers = this.layerService.getProductIndexers();
    }

    get productsWithIndexers(): LayerProduct[] {
        return this.layerService.getProducts().filter(
            p => this.layerService.getIndexersForProduct(p.id).length > 0
        );
    }

    get fields() {
        return this.layerForm.get('fields') as FormArray;
    }

    createField(name: string, label: string, isRequired: boolean = false): FormGroup {
        return this.fb.group({
            name: [{ value: name, disabled: isRequired }, Validators.required],
            label: [label],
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
