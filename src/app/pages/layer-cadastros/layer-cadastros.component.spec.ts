import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayerCadastrosComponent } from './layer-cadastros.component';

describe('LayerCadastrosComponent', () => {
  let component: LayerCadastrosComponent;
  let fixture: ComponentFixture<LayerCadastrosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LayerCadastrosComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LayerCadastrosComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
