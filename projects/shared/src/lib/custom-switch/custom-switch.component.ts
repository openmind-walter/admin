import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-custom-switch',
  standalone: true,
  templateUrl: './custom-switch.component.html',
  styleUrls: ['./custom-switch.component.scss']
})
export class CustomSwitchComponent {
  @Input() checked = false;
  @Output() toggle = new EventEmitter<void>();
  onClick(event: MouseEvent) {
    event.stopPropagation();
    this.toggle.emit();
  }
}
