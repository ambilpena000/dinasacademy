import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { sanitizeProfileInput, isProfileComplete } from './profile';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async findOne(id: number): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User tidak ditemukan');
    return user;
  }

  async findOneWithPassword(id: number): Promise<User | null> {
    return this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.id = :id', { id })
      .getOne();
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .getOne();
  }

  // FIX #7: cari user by token verifikasi email
  async findByVerifyToken(token: string): Promise<User | null> {
    return this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.emailVerifyToken')
      .where('user.emailVerifyToken = :token', { token })
      .getOne();
  }

  async create(data: Partial<User>): Promise<User> {
    const user = this.userRepo.create(data);
    return this.userRepo.save(user);
  }

  async update(id: number, data: Partial<User>): Promise<User> {
    await this.userRepo.update(id, data as any);
    return this.findOne(id);
  }

  /** Peserta mengubah profilnya sendiri — hanya field profil, status lengkap dihitung server. */
  async updateOwnProfile(id: number, body: any): Promise<User> {
    const data = sanitizeProfileInput(body);
    const current = await this.findOne(id);
    const merged = { ...current, ...data };
    if (merged.targetType === 'Sekdin') data.targetMajor = merged.targetMajor = null as any;
    data.profileCompleted = isProfileComplete(merged);
    return this.update(id, data);
  }

  /** Tolak aksi (ambil/pesan paket) jika profil peserta belum lengkap. Admin dikecualikan. */
  async assertProfileComplete(id: number): Promise<void> {
    const user = await this.findOne(id);
    if (user.role === 'admin') return;
    if (!isProfileComplete(user)) {
      throw new ForbiddenException('Lengkapi profil kamu terlebih dahulu sebelum memilih paket.');
    }
  }

  async findAll(): Promise<User[]> {
    return this.userRepo.find({ order: { joinDate: 'DESC' } });
  }
}
