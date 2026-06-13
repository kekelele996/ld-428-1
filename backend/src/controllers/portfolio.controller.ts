import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';

import type { Portfolio } from '../models/portfolio.schema';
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
  async create(@Body() body: Partial<Portfolio> & { artworkId?: string }) {
    return ok(await this.portfolioService.create(body));
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() body: Partial<Portfolio>) {
    return ok(await this.portfolioService.update(id, body));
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
