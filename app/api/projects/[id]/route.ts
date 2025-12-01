import { NextRequest, NextResponse } from 'next/server';
import { projectService } from '@/lib/db-domain';
import { verifyToken } from '@/lib/auth-middleware';

export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const { id } = await params;
		const project = await projectService.getById(id);

		if (!project) {
			return NextResponse.json({ error: 'Project not found' }, { status: 404 });
		}

		return NextResponse.json({
			success: true,
			data: project,
		});
	} catch (error) {
		console.error('Get project error:', error);
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}

export async function PUT(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const { id } = await params;

		const token = request.headers.get('Authorization')?.replace('Bearer ', '');
		if (!token) {
			return NextResponse.json({ error: 'Authorization required' }, { status: 401 });
		}

		const decoded = verifyToken(token);
		if (!decoded || decoded.role !== 'admin') {
			return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
		}

		const existing = await projectService.getById(id);
		if (!existing) {
			return NextResponse.json({ error: 'Project not found' }, { status: 404 });
		}

		const data = await request.json();

		if (!data.title || !data.fundingAgency) {
			return NextResponse.json(
				{ error: 'Title and fundingAgency are required' },
				{ status: 400 }
			);
		}

		if (!Number.isFinite(data.startYear) || !Number.isFinite(data.endYear)) {
			return NextResponse.json(
				{ error: 'startYear and endYear must be valid numbers' },
				{ status: 400 }
			);
		}

		if (data.startYear > data.endYear) {
			return NextResponse.json(
				{ error: 'startYear must be less than or equal to endYear' },
				{ status: 400 }
			);
		}

		const normalized = {
			title: data.title.trim(),
			fundingAgency: data.fundingAgency.trim(),
			startYear: data.startYear,
			endYear: data.endYear,
			totalBudget:
				typeof data.totalBudget === 'string' && data.totalBudget.trim().length > 0
					? data.totalBudget
					: '0',
			description: data.description ?? '',
			status: data.status,
			coreTechnologies: Array.isArray(data.coreTechnologies) ? data.coreTechnologies : [],
			applications: Array.isArray(data.applications) ? data.applications : [],
			developedMaterials: Array.isArray(data.developedMaterials) ? data.developedMaterials : [],
		};

		const updated = await projectService.update(id, normalized);

		return NextResponse.json({
			success: true,
			message: 'Project updated successfully',
			data: updated,
		});
	} catch (error) {
		console.error('Update project error:', error);
		return NextResponse.json(
			{ error: error instanceof Error ? error.message : 'Internal server error' },
			{ status: 500 }
		);
	}
}

export async function DELETE(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const { id } = await params;

		const token = request.headers.get('Authorization')?.replace('Bearer ', '');
		if (!token) {
			return NextResponse.json({ error: 'Authorization required' }, { status: 401 });
		}

		const decoded = verifyToken(token);
		if (!decoded || decoded.role !== 'admin') {
			return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
		}

		const existing = await projectService.getById(id);
		if (!existing) {
			return NextResponse.json({ error: 'Project not found' }, { status: 404 });
		}

		await projectService.delete(id);

		return NextResponse.json({
			success: true,
			message: 'Project deleted successfully',
		});
	} catch (error) {
		console.error('Delete project error:', error);
		return NextResponse.json(
			{ error: error instanceof Error ? error.message : 'Internal server error' },
			{ status: 500 }
		);
	}
}
