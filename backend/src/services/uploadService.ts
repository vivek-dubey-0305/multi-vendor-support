import cloudinary from '../config/cloudinary';
import { env } from '../config/env';
import { AppError } from '../utils/errors';

export function createUploadSignature(userId: string, folder: string) {
  if (!env.cloudinaryCloudName || !env.cloudinaryApiKey || !env.cloudinaryApiSecret) {
    throw new AppError('Cloudinary is not configured', 500, 'CLOUDINARY_NOT_CONFIGURED');
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const fullFolder = `vendorhub/${folder}/${userId}`;
  const paramsToSign = {
    folder: fullFolder,
    timestamp,
    transformation: 'c_limit,w_1200,h_1200,q_auto,f_auto',
  };

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    env.cloudinaryApiSecret,
  );

  return {
    signature,
    timestamp,
    folder: fullFolder,
    transformation: paramsToSign.transformation,
    apiKey: env.cloudinaryApiKey,
    cloudName: env.cloudinaryCloudName,
  };
}

export async function deleteCloudinaryAsset(publicId: string): Promise<void> {
  if (!publicId || !env.cloudinaryApiSecret) return;
  await cloudinary.uploader.destroy(publicId, { invalidate: true });
}
