import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { EncryptionService } from './encryption.service';
import { EncryptRequestDto } from '../dto/encrypt-request.dto';
import { DecryptRequestDto } from '../dto/decrypt-request.dto';
import { EncryptResponseDto } from '../dto/encrypt-response.dto';
import { DecryptResponseDto } from '../dto/decrypt-response.dto';

@ApiTags('Encryption')
@Controller()
export class EncryptionController {
  constructor(private readonly encryptionService: EncryptionService) {}

  @Post('get-encrypt-data')
  @ApiOperation({ summary: 'Encrypt your data' })
  @ApiResponse({
    status: 200,
    description: 'Payload encrypted successfully',
    type: EncryptResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request payload',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async encryptData(@Body() body: EncryptRequestDto): Promise<EncryptResponseDto> {
    try {
      const { data1, data2 } = this.encryptionService.encrypt(body.payload);
      
      return {
        successful: true,
        error_code: null,
        data: {
          data1,
          data2,
        },
      };
    } catch (error) {
      return {
        successful: false,
        error_code: 'ENCRYPTION_ERROR',
        data: null,
      };
    }
  }

  @Post('get-decrypt-data')
  @ApiOperation({ summary: 'Decrypt your data' })
  @ApiResponse({
    status: 200,
    description: 'Data decrypted successfully',
    type: DecryptResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request data',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async decryptData(@Body() body: DecryptRequestDto): Promise<DecryptResponseDto> {
    try {
      const payload = this.encryptionService.decrypt(body.data1, body.data2);
      
      return {
        successful: true,
        error_code: null,
        data: {
          payload,
        },
      };
    } catch (error) {
      return {
        successful: false,
        error_code: 'DECRYPTION_ERROR',
        data: null,
      };
    }
  }
}
