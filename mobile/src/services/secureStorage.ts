import * as SecureStore from 'expo-secure-store'

export type SecureStorageStatus = 'unknown' | 'signedIn' | 'signedOut'

export interface SecureStorageTokens {
  accessToken: string | null
  refreshToken: string | null
}

const ACCESS_TOKEN_KEY = 'tempo_access_token'
const REFRESH_TOKEN_KEY = 'tempo_refresh_token'

export class SecureStorageService {
  private status: SecureStorageStatus = 'unknown'
  private tokens: SecureStorageTokens = { accessToken: null, refreshToken: null }

  constructor() {
    void this.loadTokens()
  }

  private async loadTokens(): Promise<void> {
    const [accessToken, refreshToken] = await Promise.all([
      SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
    ])
    this.tokens = { accessToken, refreshToken }
    this.status = accessToken || refreshToken ? 'signedIn' : 'signedOut'
  }

  getStatus(): SecureStorageStatus {
    return this.status
  }

  getAccessToken(): string | null {
    return this.tokens.accessToken
  }

  getRefreshToken(): string | null {
    return this.tokens.refreshToken
  }

  async signIn(accessToken: string, refreshToken: string): Promise<void> {
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
    ])
    this.tokens = { accessToken, refreshToken }
    this.status = 'signedIn'
  }

  async signOut(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    ])
    this.tokens = { accessToken: null, refreshToken: null }
    this.status = 'signedOut'
  }

  async setRefreshToken(refreshToken: string): Promise<void> {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken)
    this.tokens.refreshToken = refreshToken
  }
}

export const secureStorage = new SecureStorageService()
