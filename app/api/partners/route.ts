import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth-middleware';
import { listPartners, savePartnerEntry } from '@/lib/partners';
import { uploadFile } from '@/lib/storage';

const MAX_BYTES = 2 * 1024 * 1024;
const response = (body: object, status = 200) => NextResponse.json(body, {
    status, headers: { 'Cache-Control': 'no-store' },
});

function denyMutation(request: NextRequest) {
    const token = request.cookies.get('token')?.value;
    const user = token ? verifyToken(token) : null;
    if (!user) return response({ error: '로그인이 필요합니다.' }, 401);
    if (user.role !== 'admin') return response({ error: '관리자만 변경할 수 있습니다.' }, 403);
    const origin = request.headers.get('origin');
    const host = request.headers.get('host');
    if (origin !== request.nextUrl.origin && (!host || origin !== `https://${host}`)) {
        return response({ error: '허용되지 않은 요청입니다.' }, 403);
    }
    return null;
}

function imageType(bytes: Buffer) {
    if (bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return ['png', 'image/png'];
    if (bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return ['jpg', 'image/jpeg'];
    if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return ['webp', 'image/webp'];
    return null;
}

export async function GET() {
    try {
        return response({ success: true, data: await listPartners() });
    } catch (error) {
        console.error('Partner list failed', error);
        return response({ error: '협력사 목록을 불러오지 못했습니다.' }, 500);
    }
}

function isPartnerId(id: string | null): id is string {
    return !!id && /^(?:legacy-\d{1,2}|[a-f0-9-]{36})$/.test(id);
}

async function writePartner(request: NextRequest, editing: boolean) {
    const denied = denyMutation(request);
    if (denied) return denied;
    const id = editing ? request.nextUrl.searchParams.get('id') : randomUUID();
    if (!isPartnerId(id)) return response({ error: '잘못된 협력사입니다.' }, 400);
    if (Number(request.headers.get('content-length')) > MAX_BYTES + 16384) {
        return response({ error: '로고는 2MB 이하여야 합니다.' }, 413);
    }
    const form = await request.formData().catch(() => null);
    const name = form?.get('name');
    const rawUrl = form?.get('url');
    const logo = form?.get('logo');
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 80 || typeof rawUrl !== 'string' || rawUrl.length > 2048 || (logo != null && !(logo instanceof File)) || (logo instanceof File && logo.size > MAX_BYTES)) {
        return response({ error: '이름, 링크, 2MB 이하 로고를 확인해 주세요.' }, 400);
    }
    const newLogo = logo instanceof File && logo.size ? logo : null;
    if (!editing && !newLogo) return response({ error: '로고를 선택해 주세요.' }, 400);

    let url = '';
    if (rawUrl.trim() || !editing) {
        let parsed: URL;
        try { parsed = new URL(rawUrl.trim()); } catch { return response({ error: '올바른 링크를 입력해 주세요.' }, 400); }
        if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
            return response({ error: 'http 또는 https 링크만 사용할 수 있습니다.' }, 400);
        }
        url = parsed.href;
    }

    try {
        const existing = editing ? (await listPartners()).find((item) => item.id === id) : null;
        if (editing && !existing) return response({ error: '협력사를 찾을 수 없습니다.' }, 404);
        let image = existing?.image;
        if (newLogo) {
            const bytes = Buffer.from(await newLogo.arrayBuffer());
            const type = imageType(bytes);
            if (!type) return response({ error: 'PNG, JPG, WebP 로고만 사용할 수 있습니다.' }, 400);
            const uploaded = await uploadFile(`partners/images/${randomUUID()}.${type[0]}`, bytes, type[1]);
            image = uploaded.location;
        }
        if (!image) return response({ error: '로고를 선택해 주세요.' }, 400);
        const partner = { id, name: name.trim(), image, url };
        await savePartnerEntry(id, { partner });
        return response({ success: true, data: partner }, editing ? 200 : 201);
    } catch (error) {
        console.error('Partner save failed', error);
        return response({ error: '협력사 정보를 저장하지 못했습니다.' }, 500);
    }
}

export async function POST(request: NextRequest) {
    return writePartner(request, false);
}

export async function PATCH(request: NextRequest) {
    return writePartner(request, true);
}

export async function DELETE(request: NextRequest) {
    const denied = denyMutation(request);
    if (denied) return denied;
    const id = request.nextUrl.searchParams.get('id');
    if (!isPartnerId(id)) return response({ error: '잘못된 협력사입니다.' }, 400);
    try {
        const partner = (await listPartners()).find((item) => item.id === id);
        if (!partner) return response({ error: '협력사를 찾을 수 없습니다.' }, 404);
        await savePartnerEntry(id, { partner, hidden: true });
        return response({ success: true });
    } catch (error) {
        console.error('Partner removal failed', error);
        return response({ error: '협력사를 목록에서 제거하지 못했습니다.' }, 500);
    }
}
