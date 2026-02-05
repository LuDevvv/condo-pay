import { IStorageService } from '../../domain/interfaces/storage-service';

export class R2StorageService implements IStorageService {
    constructor(private bucket: R2Bucket) { }

    async upload(key: string, data: ReadableStream | ArrayBuffer | Uint8Array, contentType: string): Promise<string> {
        await this.bucket.put(key, data, {
            httpMetadata: { contentType },
        });
        return key; // We return the key, not a public URL since it's private
    }

    async getSignedUrl(key: string): Promise<string> {
        // R2 doesn't have native signed URLs in the Worker API without subtle workaround 
        // or using another domain. For simplicity in MVP, we might return a custom API path.
        return `/vouchers/${key}`;
    }
}
