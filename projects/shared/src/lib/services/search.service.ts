import { Injectable, EventEmitter } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  searchEvent = new EventEmitter<string | null>(); // Create an event emitter
}
