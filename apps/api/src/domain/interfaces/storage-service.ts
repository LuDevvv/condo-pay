export interface IStorageService {
    upload(key: string, data: ReadableStream | ArrayBuffer | Uint8Array, contentType: string): Promise<string>;
    getSignedUrl(key: string): Promise<string>;
}
