import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { PrismaService } from '@app/database';
import { PaginationDto, PaginationMeta } from '@app/common/dto';
import { hashPassword, buildWhereClause, buildOrderBy } from '@app/common/utils';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ─── List Users ────────────────────────────────────────
  async findAll(query: PaginationDto) {
    const where: any = { deletedAt: null };

    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search } },
        { lastName: { contains: query.search } },
        { email: { contains: query.search } },
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: query.skip,
        take: query.limit,
        orderBy: buildOrderBy(query.sortBy, query.sortOrder),
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          avatar: true,
          phone: true,
          isActive: true,
          isEmailVerified: true,
          lastLoginAt: true,
          provider: true,
          createdAt: true,
          department: { select: { id: true, name: true } },
          userRoles: {
            include: { role: { select: { id: true, name: true, displayName: true } } },
          },
          userTeams: {
            include: { team: { select: { id: true, name: true } } },
          },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users,
      meta: new PaginationMeta(total, query.page, query.limit),
    };
  }

  // ─── Get User ──────────────────────────────────────────
  async findOne(id: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      include: {
        department: true,
        userRoles: { include: { role: true } },
        userTeams: { include: { team: true } },
      },
    });

    if (!user) throw new NotFoundException('User not found');

    const { password, mfaSecret, emailVerifyToken, resetPasswordToken, ...result } = user;
    return result;
  }

  // ─── Create User ───────────────────────────────────────
  async create(data: {
    email: string;
    firstName: string;
    lastName: string;
    password: string;
    roleIds?: string[];
    departmentId?: string;
  }) {
    const existing = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new ConflictException('Email already exists');

    const hashed = await hashPassword(data.password);

    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        password: hashed,
        isEmailVerified: true, // Admin-created users are pre-verified
        departmentId: data.departmentId,
        userRoles: data.roleIds?.length
          ? { create: data.roleIds.map((roleId) => ({ roleId })) }
          : undefined,
      },
      include: {
        userRoles: { include: { role: true } },
        department: true,
      },
    });

    const { password, mfaSecret, ...result } = user;
    return result;
  }

  // ─── Update User ───────────────────────────────────────
  async update(id: string, data: Partial<{
    firstName: string;
    lastName: string;
    phone: string;
    avatar: string;
    isActive: boolean;
    departmentId: string;
    preferences: any;
  }>) {
    await this.findOne(id); // Ensure exists

    const user = await this.prisma.user.update({
      where: { id },
      data,
      include: {
        userRoles: { include: { role: true } },
        department: true,
      },
    });

    const { password, mfaSecret, emailVerifyToken, resetPasswordToken, ...result } = user;
    return result;
  }

  // ─── Delete User (Soft) ────────────────────────────────
  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    return { message: 'User deleted successfully' };
  }

  // ─── Assign Roles ──────────────────────────────────────
  async assignRoles(userId: string, roleIds: string[]) {
    await this.findOne(userId);

    // Remove existing roles
    await this.prisma.userRole.deleteMany({ where: { userId } });

    // Assign new roles
    await this.prisma.userRole.createMany({
      data: roleIds.map((roleId) => ({ userId, roleId })),
    });

    return this.findOne(userId);
  }

  // ─── List Roles ────────────────────────────────────────
  async findAllRoles() {
    return this.prisma.role.findMany({
      include: {
        rolePermissions: { include: { permission: true } },
        _count: { select: { userRoles: true } },
      },
      orderBy: { level: 'desc' },
    });
  }

  // ─── List Permissions ──────────────────────────────────
  async findAllPermissions() {
    return this.prisma.permission.findMany({
      orderBy: [{ module: 'asc' }, { action: 'asc' }],
    });
  }

  // ─── Teams ─────────────────────────────────────────────
  async findAllTeams(query: PaginationDto) {
    const [teams, total] = await Promise.all([
      this.prisma.team.findMany({
        where: { deletedAt: null },
        skip: query.skip,
        take: query.limit,
        include: {
          department: true,
          _count: { select: { userTeams: true } },
        },
      }),
      this.prisma.team.count({ where: { deletedAt: null } }),
    ]);

    return { data: teams, meta: new PaginationMeta(total, query.page, query.limit) };
  }

  // ─── Departments ───────────────────────────────────────
  async findAllDepartments() {
    return this.prisma.department.findMany({
      where: { deletedAt: null },
      include: { _count: { select: { users: true, teams: true } } },
    });
  }
}
