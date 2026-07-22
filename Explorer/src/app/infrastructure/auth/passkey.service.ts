import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, firstValueFrom } from 'rxjs';
import { environment } from 'src/env/environment';
import { TokenStorage } from './jwt/token.service';
import {
  PasskeyRegistrationOptionsRequest,
  PasskeyRegistrationOptionsResponse,
  PasskeyRegistrationComplete,
  PasskeyLoginOptionsRequest,
  PasskeyLoginOptionsResponse,
  PasskeyLoginComplete,
  PasskeyCredential,
  PasskeyRename
} from './model/passkey.model';
import { AuthenticationResponse } from './model/authentication-response.model';
import { BehaviorSubject } from 'rxjs';
import { User } from './model/user.model';
import { JwtHelperService } from '@auth0/angular-jwt';

@Injectable({
  providedIn: 'root'
})
export class PasskeyService {
  private apiUrl = environment.apiHost + 'passkeys';

  constructor(
    private http: HttpClient,
    private tokenStorage: TokenStorage
  ) {}

  getRegistrationOptions(deviceName?: string): Observable<PasskeyRegistrationOptionsResponse> {
    const request: PasskeyRegistrationOptionsRequest = { deviceName };
    return this.http.post<PasskeyRegistrationOptionsResponse>(`${this.apiUrl}/register/options`, request);
  }

  completeRegistration(attestationResponse: string, deviceName?: string): Observable<PasskeyCredential> {
    const request: PasskeyRegistrationComplete = { attestationResponse, deviceName };
    return this.http.post<PasskeyCredential>(`${this.apiUrl}/register/complete`, request);
  }

  getLoginOptions(username?: string): Observable<PasskeyLoginOptionsResponse> {
    const request: PasskeyLoginOptionsRequest = { username };
    return this.http.post<PasskeyLoginOptionsResponse>(`${this.apiUrl}/login/options`, request);
  }

  completeLogin(assertionResponse: string, sessionId: string): Observable<AuthenticationResponse> {
    const request: PasskeyLoginComplete = { assertionResponse, sessionId };
    return this.http.post<AuthenticationResponse>(`${this.apiUrl}/login/complete`, request);
  }

  getUserPasskeys(): Observable<PasskeyCredential[]> {
    return this.http.get<PasskeyCredential[]>(this.apiUrl);
  }

  renamePasskey(id: number, deviceName: string): Observable<PasskeyCredential> {
    const request: PasskeyRename = { deviceName };
    return this.http.put<PasskeyCredential>(`${this.apiUrl}/${id}/rename`, request);
  }

  deletePasskey(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  isPasskeySupported(): boolean {
    return !!(window.PublicKeyCredential &&
              typeof window.PublicKeyCredential === 'function');
  }

  async registerPasskey(deviceName?: string, user$?: BehaviorSubject<User>): Promise<PasskeyCredential> {
    const optionsResponse = await firstValueFrom(this.getRegistrationOptions(deviceName));
    if (!optionsResponse) {
      throw new Error('Failed to get registration options');
    }

    const options = JSON.parse(optionsResponse.options);

    options.challenge = this.base64UrlToArrayBuffer(options.challenge);
    options.user.id = this.base64UrlToArrayBuffer(options.user.id);

    if (options.excludeCredentials) {
      options.excludeCredentials = options.excludeCredentials.map((cred: any) => ({
        ...cred,
        id: this.base64UrlToArrayBuffer(cred.id)
      }));
    }

    const credential = await navigator.credentials.create({
      publicKey: options
    }) as PublicKeyCredential;

    if (!credential) {
      throw new Error('Failed to create credential');
    }

    const attestationResponse = credential.response as AuthenticatorAttestationResponse;

    const attestationObject = {
      id: credential.id,
      rawId: this.arrayBufferToBase64Url(credential.rawId),
      type: credential.type,
      response: {
        clientDataJSON: this.arrayBufferToBase64Url(attestationResponse.clientDataJSON),
        attestationObject: this.arrayBufferToBase64Url(attestationResponse.attestationObject)
      }
    };

    const result = await firstValueFrom(this.completeRegistration(
      JSON.stringify(attestationObject),
      deviceName
    ));

    if (!result) {
      throw new Error('Failed to complete registration');
    }

    return result;
  }

  async loginWithPasskey(username?: string): Promise<{ token: AuthenticationResponse; user: User }> {
    const optionsResponse = await firstValueFrom(this.getLoginOptions(username));
    if (!optionsResponse) {
      throw new Error('Failed to get login options');
    }

    const options = JSON.parse(optionsResponse.options);
    const sessionId = optionsResponse.sessionId;

    options.challenge = this.base64UrlToArrayBuffer(options.challenge);

    if (options.allowCredentials) {
      options.allowCredentials = options.allowCredentials.map((cred: any) => ({
        ...cred,
        id: this.base64UrlToArrayBuffer(cred.id)
      }));
    }

    const credential = await navigator.credentials.get({
      publicKey: options
    }) as PublicKeyCredential;

    if (!credential) {
      throw new Error('Failed to get credential');
    }

    const assertionResponse = credential.response as AuthenticatorAssertionResponse;

    const assertionObject = {
      id: credential.id,
      rawId: this.arrayBufferToBase64Url(credential.rawId),
      type: credential.type,
      response: {
        clientDataJSON: this.arrayBufferToBase64Url(assertionResponse.clientDataJSON),
        authenticatorData: this.arrayBufferToBase64Url(assertionResponse.authenticatorData),
        signature: this.arrayBufferToBase64Url(assertionResponse.signature),
        userHandle: assertionResponse.userHandle
          ? this.arrayBufferToBase64Url(assertionResponse.userHandle)
          : null
      }
    };

    const authResponse = await firstValueFrom(this.completeLogin(
      JSON.stringify(assertionObject),
      sessionId
    ));

    if (!authResponse) {
      throw new Error('Failed to complete login');
    }

    this.tokenStorage.saveAccessToken(authResponse.accessToken);

    const jwtHelperService = new JwtHelperService();
    const decodedToken = jwtHelperService.decodeToken(authResponse.accessToken);
    const user: User = {
      id: +decodedToken.id,
      username: decodedToken.username,
      role: decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'],
      personId: decodedToken.personId ? +decodedToken.personId : undefined
    };

    return { token: authResponse, user };
  }

  private base64UrlToArrayBuffer(base64url: string): ArrayBuffer {
    const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
    const paddedBase64 = base64 + '=='.slice(0, (4 - base64.length % 4) % 4);
    const binary = atob(paddedBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  private arrayBufferToBase64Url(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64 = btoa(binary);
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }
}
