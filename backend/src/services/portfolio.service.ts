import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Portfolio, PortfolioDocument } from '../models/portfolio.schema';

@Injectable()
export class PortfolioService {
  constructor(
    @InjectModel(Portfolio.name) private readonly portfolioModel: Model<PortfolioDocument>,
  ) {}

  async list(userId: string) {
    return this.portfolioModel.find({ userId }).sort({ createdAt: -1 }).lean();
  }

  async getById(id: string) {
    const portfolio = await this.portfolioModel.findById(id).lean();
    if (!portfolio) throw new NotFoundException('Portfolio not found');
    return portfolio;
  }

  async create(input: Partial<Portfolio>) {
    return this.portfolioModel.create({ userId: 'viewer-api', ...input });
  }

  async update(id: string, input: Partial<Portfolio>) {
    const updated = await this.portfolioModel.findByIdAndUpdate(id, input, { new: true }).lean();
    if (!updated) throw new NotFoundException('Portfolio not found');
    return updated;
  }

  async delete(id: string) {
    const deleted = await this.portfolioModel.findByIdAndDelete(id).lean();
    if (!deleted) throw new NotFoundException('Portfolio not found');
    return deleted;
  }

  async addArtwork(id: string, artworkId: string) {
    const updated = await this.portfolioModel
      .findByIdAndUpdate(id, { $addToSet: { artworkIds: new Types.ObjectId(artworkId) } }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('Portfolio not found');
    return updated;
  }

  async removeArtwork(id: string, artworkId: string) {
    const updated = await this.portfolioModel
      .findByIdAndUpdate(id, { $pull: { artworkIds: new Types.ObjectId(artworkId) } }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('Portfolio not found');
    return updated;
  }
}
