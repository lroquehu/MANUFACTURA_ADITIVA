import { Component, OnInit, inject, PLATFORM_ID, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { IotService } from '../../../core/services/iot.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-settings.component.html',
  styleUrl: './admin-settings.component.css'
})
export class AdminSettingsComponent implements OnInit {
  platformId = inject(PLATFORM_ID);
  iotService = inject(IotService);
  authService = inject(AuthService);

  // States
  exhibitionMode = signal(false);
  audioMode = signal(false);
  motorMode = signal(false);

  user = this.authService.currentUser();

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.exhibitionMode.set(localStorage.getItem('exhibition_mode') === 'true');
      this.audioMode.set(localStorage.getItem('audio_mode') === 'true');
      this.motorMode.set(localStorage.getItem('motor_mode') === 'true');
    }
  }

  toggleExhibitionMode() {
    this.exhibitionMode.update(v => !v);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('exhibition_mode', String(this.exhibitionMode()));
      if (this.exhibitionMode()) {
        this.iotService.connect();
      } else {
        this.iotService.disconnect();
      }
    }
  }

  toggleAudioMode() {
    this.audioMode.update(v => !v);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('audio_mode', String(this.audioMode()));
    }
  }

  toggleMotorMode() {
    this.motorMode.update(v => !v);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('motor_mode', String(this.motorMode()));
    }
  }
}
