import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LayerService, LayerParameterization, LayerProduct, LayerIndexer, LayerProfile } from '../../services/layer.service';

@Component({
  selector: 'app-layer-param-list',
  imports: [CommonModule, FormsModule],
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

  // Bulk apply modal state
  showBulkApplyModal = false;
  bulkApplySelectedProduct = '';
  bulkApplySelectedProfile = '';
  bulkApplySelectedIndexers: Set<string> = new Set();
  bulkApplyMessage = '';
  bulkApplySuccess = false;
  readonly FIXED_PROFILES: string[];

  constructor(private layerService: LayerService) {
    this.FIXED_PROFILES = this.layerService.FIXED_PROFILES;
  }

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

  // Bulk Apply Methods
  openBulkApplyModal() {
    this.showBulkApplyModal = true;
    this.bulkApplySelectedProduct = '';
    this.bulkApplySelectedProfile = '';
    this.bulkApplySelectedIndexers.clear();
    this.bulkApplyMessage = '';
    this.bulkApplySuccess = false;
  }

  closeBulkApplyModal() {
    this.showBulkApplyModal = false;
  }

  getProfilesForProduct(productId: string): LayerProfile[] {
    return this.profiles.filter(p => p.product === productId);
  }

  getIndexersForBulkApply(productId: string): LayerIndexer[] {
    if (!productId) return [];
    const existingIndexerIds = this.parameterizations
      .filter(p => p.product === productId)
      .map(p => p.indexer);
    return this.indexers.filter(i => existingIndexerIds.includes(i.id));
  }

  toggleIndexerSelection(indexerId: string) {
    if (this.bulkApplySelectedIndexers.has(indexerId)) {
      this.bulkApplySelectedIndexers.delete(indexerId);
    } else {
      this.bulkApplySelectedIndexers.add(indexerId);
    }
  }

  selectAllIndexers() {
    const availableIndexers = this.getIndexersForBulkApply(this.bulkApplySelectedProduct);
    for (const indexer of availableIndexers) {
      this.bulkApplySelectedIndexers.add(indexer.id);
    }
  }

  deselectAllIndexers() {
    this.bulkApplySelectedIndexers.clear();
  }

  applyProfileBulk() {
    if (!this.bulkApplySelectedProduct || !this.bulkApplySelectedProfile || this.bulkApplySelectedIndexers.size === 0) {
      this.bulkApplyMessage = 'Por favor, selecione um produto, um perfil e pelo menos um indexador.';
      this.bulkApplySuccess = false;
      return;
    }

    const indexerIds = Array.from(this.bulkApplySelectedIndexers);
    const result = this.layerService.applyProfileToMultipleIndexers(
      this.bulkApplySelectedProfile, this.bulkApplySelectedProduct, indexerIds
    );

    if (result.applied > 0 && result.skipped.length === 0) {
      this.bulkApplyMessage = `Perfil aplicado com sucesso a ${result.applied} parametrização(ões).`;
      this.bulkApplySuccess = true;
      this.loadData();
      setTimeout(() => this.closeBulkApplyModal(), 1500);
    } else if (result.applied > 0 && result.skipped.length > 0) {
      const skippedNames = result.skipped.map(id => this.getIndexerName(id)).join(', ');
      this.bulkApplyMessage = `Perfil aplicado a ${result.applied} parametrização(ões). Perfil "${this.bulkApplySelectedProfile}" não criado para: ${skippedNames}.`;
      this.bulkApplySuccess = false;
      this.loadData();
    } else {
      const skippedNames = result.skipped.map(id => this.getIndexerName(id)).join(', ');
      this.bulkApplyMessage = `Nenhuma parametrização atualizada. O perfil "${this.bulkApplySelectedProfile}" não foi criado para: ${skippedNames}.`;
      this.bulkApplySuccess = false;
    }
  }
}
