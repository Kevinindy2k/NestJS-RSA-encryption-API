import { ApiProperty } from '@nestjs/swagger';

export class DecryptedDataDto {
  @ApiProperty({
    description: 'Decrypted payload',
    example: 'Hello, this is a secret message!',
  })
  payload: string;
}

export class DecryptResponseDto {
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
    description: 'Decrypted payload data',
    type: DecryptedDataDto,
    nullable: true,
  })
  data: DecryptedDataDto | null;
}
