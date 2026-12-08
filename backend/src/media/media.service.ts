import { Injectable } from '@nestjs/common';
import { v2 as cloudinary, UploadApiResponse, UploadApiErrorResponse } from 'cloudinary';
import * as streamifier from 'streamifier'; // Or use standard readable streams
import 'multer'

@Injectable()
export class MediaService {
  async uploadImage(file: Express.Multer.File): Promise<UploadApiResponse | UploadApiErrorResponse> {
    return new Promise((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream(
        { folder: 'dental-clinic' },
        (error, result) => {
          if (error) return reject(error);
          resolve(result!);
        },
      );
      // Convert buffer to stream
      const stream = streamifier;
      stream.createReadStream(file.buffer).pipe(upload);
    });
  }
}