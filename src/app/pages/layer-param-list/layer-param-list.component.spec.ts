import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayerParamList } from './layer-param-list';

describe('LayerParamList', () => {
  let component: LayerParamList;
  let fixture: ComponentFixture<LayerParamList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LayerParamList],
    }).compileComponents();

    fixture = TestBed.createComponent(LayerParamList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
