import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Profil kini wajib lengkap sebelum memilih paket, dan status "lengkap" dihitung server.
 * Hitung ulang profileCompleted untuk akun lama dengan aturan yang sama seperti users/profile.ts:
 * nama, sekolah, nomor HP valid, jalur (PTN/Sekdin), kampus tujuan, dan prodi (khusus PTN).
 */
export class RecomputeProfileCompleted1796000000000 implements MigrationInterface {
  name = 'RecomputeProfileCompleted1796000000000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`
      UPDATE "user" SET "profileCompleted" = (
        COALESCE(btrim("name"), '') <> ''
        AND COALESCE(btrim("school"), '') <> ''
        AND COALESCE(btrim("targetUniversity"), '') <> ''
        AND regexp_replace(regexp_replace(COALESCE("phone", ''), '[\\s\\-().+]', '', 'g'), '^62', '0') ~ '^08[0-9]{8,13}$'
        AND "targetType" IN ('PTN', 'Sekdin')
        AND ("targetType" <> 'PTN' OR COALESCE(btrim("targetMajor"), '') <> '')
      )
      WHERE "role" <> 'admin'
    `);
  }

  public async down(): Promise<void> {
    // Tidak dikembalikan — nilai lama dihitung di browser dan tidak bisa dipercaya.
  }
}
