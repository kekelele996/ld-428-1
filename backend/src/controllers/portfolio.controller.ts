import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';

import { PortfolioService } from '../services/portfolio.service';
import { ok } from '../utils/response';

@Controller('api/portfolios')
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  @Get()
  async list(@Query('userId') userId?: string) {
    return ok(await this.portfolioService.list(userId ?? 'viewer-api'));
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return ok(await this.portfolioService.getById(id));
  }

  @Post()
  async create(@Body() body: Record<string, unknown>) {
    return ok(await this.portfolioService.create(body as Partial<import('../models/portfolio.schema').Portfolio>));
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return ok(await this.portfolioService.update(id, body as Partial<import('../models/portfolio.schema').Portfolio>));
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return ok(await this.portfolioService.delete(id));
  }

  @Post(':id/artworks/:artworkId')
  async addArtwork(@Param('id') id: string, @Param('artworkId') artworkId: string) {
    return ok(await this.portfolioService.addArtwork(id, artworkId));
  }

  @Delete(':id/artworks/:artworkId')
  async removeArtwork(@Param('id') id: string, @Param('artworkId') artworkId: string) {
    return ok(await this.portfolioService.removeArtwork(id, artworkId));
  }
}
