export interface PasskeyRegistrationOptionsRequest {
  deviceName?: string;
}

export interface PasskeyRegistrationOptionsResponse {
  options: string;
}

export interface PasskeyRegistrationComplete {
  attestationResponse: string;
  deviceName?: string;
}

export interface PasskeyLoginOptionsRequest {
  username?: string;
}

export interface PasskeyLoginOptionsResponse {
  options: string;
  sessionId: string;
}

export interface PasskeyLoginComplete {
  assertionResponse: string;
  sessionId: string;
}

export interface PasskeyCredential {
  id: number;
  deviceName?: string;
  createdAt: Date;
  lastUsedAt?: Date;
}

export interface PasskeyRename {
  deviceName: string;
}
