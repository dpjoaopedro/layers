import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LayerService, LayerParameterization, LayerProduct, LayerIndexer, LayerProfile } from '../../services/layer.service';

@Component({
  selector: 'app-layer-param-list',
  imports: [CommonModule],
  templateUrl: './layer-param-list.component.html',
  styleUrl: './layer-param-list.component.css',
})
export class LayerParamListComponent implements OnInit {
  @Output() editParam = new EventEmitter<{ productId: string, indexerId: string }>();
  @Output() createNew = new EventEmitter<void>();

  parameterizations: LayerParameterization[] = [];
  products: LayerProduct[] = [];
  indexers: LayerIndexer[] = [];
  profiles: LayerProfile[] = [];

  constructor(private layerService: LayerService) { }

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.parameterizations = this.layerService.getAllParameterizations();
    this.products = this.layerService.getProducts();
    this.indexers = this.layerService.getIndexers();
    this.profiles = this.layerService.getProfiles();
  }

  getProductName(id: string): string {
    return this.products.find(p => p.id === id)?.name || id;
  }

  getIndexerName(id: string): string {
    return this.indexers.find(i => i.id === id)?.name || id;
  }

  getActiveProfileName(param: LayerParameterization): string {
    if (!param.activeProfileId) return '—';
    return this.profiles.find(p => p.id === param.activeProfileId)?.name || '—';
  }

  onEdit(param: LayerParameterization) {
    this.editParam.emit({ productId: param.product, indexerId: param.indexer });
  }

  onCreate() {
    this.createNew.emit();
  }
}
