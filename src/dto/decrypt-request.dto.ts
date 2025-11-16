import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DecryptRequestDto {
  @ApiProperty({
    description: 'Encrypted AES key (encrypted with RSA private key)',
    example: 'encrypted_aes_key_here',
  })
  @IsString()
  @IsNotEmpty()
  data1: string;

  @ApiProperty({
    description: 'Encrypted payload (encrypted with AES)',
    example: 'encrypted_payload_here',
  })
  @IsString()
  @IsNotEmpty()
  data2: string;
}
