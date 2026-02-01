export class AddMemberDto {
userId: number; // ID of existing user
role?: 'OWNER' | 'ADMIN' | 'MEMBER';
}