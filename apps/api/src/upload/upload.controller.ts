import {
  Controller,
  Post,
  Param,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { CatalogService } from '../catalog/catalog.service';
import { Roles } from '../common/decorators';
import { CurrentUser } from '../common/current-user.decorator';

@ApiTags('upload')
@ApiBearerAuth()
@Controller('upload')
export class UploadController {
  constructor(
    private catalogService: CatalogService,
    private config: ConfigService,
  ) {}

  @Post('products/:productId/images')
  @Roles(UserRole.seller)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async uploadProductImage(
    @CurrentUser() user: { sellerProfile: { id: string } | null },
    @Param('productId') productId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('Файл не загружен');

    const baseUrl = this.config.get('PUBLIC_UPLOAD_URL', 'http://localhost:3001/uploads');
    const url = `${baseUrl}/${file.filename}`;

    return this.catalogService.addImage(user, productId, url);
  }
}
