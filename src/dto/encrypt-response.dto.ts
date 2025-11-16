import { ApiProperty } from '@nestjs/swagger';

export class EncryptedDataDto {
  @ApiProperty({
    description: 'Encrypted AES key (encrypted with RSA private key)',
    example: 'base64_encoded_encrypted_key',
  })
  data1: string;

  @ApiProperty({
    description: 'Encrypted payload (encrypted with AES)',
    example: 'hex_encoded_encrypted_payload',
  })
  data2: string;
}

export class EncryptResponseDto {
  @ApiProperty({
    description: 'Indicates if the request was successful',
    example: true,
  })
  successful: boolean;

  @ApiProperty({
    description: 'Error code if request failed',
    example: null,
    nullable: true,
  })
  error_code: string | null;

  @ApiProperty({
    description: 'Encrypted data',
    type: EncryptedDataDto,
    nullable: true,
  })
  data: EncryptedDataDto | null;
}
