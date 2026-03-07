import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { LayerService, LayerProduct, LayerIndexer, LayerProductIndexer } from '../../services/layer.service';

@Component({
  selector: 'app-layer-cadastros',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './layer-cadastros.component.html',
  styleUrl: './layer-cadastros.component.css',
})
export class LayerCadastrosComponent implements OnInit {
  productForm: FormGroup;
  indexerForm: FormGroup;
  linkForm: FormGroup;

  products: LayerProduct[] = [];
  indexers: LayerIndexer[] = [];
  productIndexers: LayerProductIndexer[] = [];

  constructor(private fb: FormBuilder, private layerService: LayerService) {
    this.productForm = this.fb.group({
      name: ['', Validators.required]
    });

    this.indexerForm = this.fb.group({
      name: ['', Validators.required]
    });

    this.linkForm = this.fb.group({
      productId: ['', Validators.required],
      indexerId: ['', Validators.required]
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

  addProduct() {
    if (this.productForm.valid) {
      const name = this.productForm.value.name;
      const id = Date.now().toString();
      this.layerService.addProduct({ id, name });
      this.productForm.reset();
      this.loadData();
    }
  }

  addIndexer() {
    if (this.indexerForm.valid) {
      const name = this.indexerForm.value.name;
      const id = Date.now().toString();
      this.layerService.addIndexer({ id, name });
      this.indexerForm.reset();
      this.loadData();
    }
  }

  linkIndexer() {
    if (this.linkForm.valid) {
      const { productId, indexerId } = this.linkForm.value;
      this.layerService.linkProductIndexer(productId, indexerId);
      this.linkForm.reset();
      this.loadData();
    }
  }

  getProductName(id: string): string {
    return this.products.find(p => p.id === id)?.name || id;
  }

  getIndexerName(id: string): string {
    return this.indexers.find(i => i.id === id)?.name || id;
  }

  get groupedLinks(): Array<{ productId: string; productName: string; indexerNames: string[] }> {
    const map = new Map<string, string[]>();
    for (const link of this.productIndexers) {
      if (!map.has(link.productId)) map.set(link.productId, []);
      map.get(link.productId)!.push(this.getIndexerName(link.indexerId));
    }
    return Array.from(map.entries()).map(([productId, indexerNames]) => ({
      productId,
      productName: this.getProductName(productId),
      indexerNames
    }));
  }
}
