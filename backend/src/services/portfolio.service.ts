import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Portfolio, PortfolioDocument } from '../models/portfolio.schema';

type LeanPortfolio = Portfolio & { _id: unknown; id?: string };

function withId<T extends LeanPortfolio>(doc: T | null): Portfolio | null {
  if (!doc) return null;
  const { _id, ...rest } = doc as LeanPortfolio;
  return { id: String(_id), ...rest } as unknown as Portfolio;
}

function withIdArray<T extends LeanPortfolio>(docs: T[]): Portfolio[] {
  return docs.map((doc) => withId(doc) as Portfolio);
}

@Injectable()
export class PortfolioService {
  constructor(
    @InjectModel(Portfolio.name) private readonly portfolioModel: Model<PortfolioDocument>,
  ) {}

  async list(userId: string) {
    const docs = await this.portfolioModel.find({ userId }).sort({ createdAt: -1 }).lean();
    return withIdArray(docs as LeanPortfolio[]);
  }

  async getById(id: string) {
    const doc = await this.portfolioModel.findById(id).lean();
    const portfolio = withId(doc as LeanPortfolio | null);
    if (!portfolio) throw new NotFoundException('Portfolio not found');
    return portfolio;
  }

  async create(input: Partial<Portfolio> & { artworkId?: string }) {
    const { artworkId, ...rest } = input;
    const artworkIds = artworkId ? [artworkId] : [];
    const saved = await this.portfolioModel.create({
      userId: 'viewer-api',
      ...rest,
      artworkIds,
    });
    return this.getById(saved._id.toHexString());
  }

  async update(id: string, input: Partial<Portfolio>) {
    const doc = await this.portfolioModel.findByIdAndUpdate(id, input, { new: true }).lean();
    const portfolio = withId(doc as LeanPortfolio | null);
    if (!portfolio) throw new NotFoundException('Portfolio not found');
    return portfolio;
  }

  async delete(id: string) {
    const doc = await this.portfolioModel.findByIdAndDelete(id).lean();
    const portfolio = withId(doc as LeanPortfolio | null);
    if (!portfolio) throw new NotFoundException('Portfolio not found');
    return portfolio;
  }

  async addArtwork(id: string, artworkId: string) {
    const doc = await this.portfolioModel
      .findByIdAndUpdate(
        id,
        { $addToSet: { artworkIds: artworkId } },
        { new: true },
      )
      .lean();
    const portfolio = withId(doc as LeanPortfolio | null);
    if (!portfolio) throw new NotFoundException('Portfolio not found');
    return portfolio;
  }

  async removeArtwork(id: string, artworkId: string) {
    const doc = await this.portfolioModel
      .findByIdAndUpdate(
        id,
        { $pull: { artworkIds: artworkId } },
        { new: true },
      )
      .lean();
    const portfolio = withId(doc as LeanPortfolio | null);
    if (!portfolio) throw new NotFoundException('Portfolio not found');
    return portfolio;
  }
}
