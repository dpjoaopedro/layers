import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayerCadastros } from './layer-cadastros';

describe('LayerCadastros', () => {
  let component: LayerCadastros;
  let fixture: ComponentFixture<LayerCadastros>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LayerCadastros],
    }).compileComponents();

    fixture = TestBed.createComponent(LayerCadastros);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
