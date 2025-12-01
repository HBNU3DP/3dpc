import { NextRequest, NextResponse } from 'next/server';
import { projectService } from '@/lib/db-domain';
import { verifyToken } from '@/lib/auth-middleware';
import type { Project } from '@/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
	try {
		const projects = await projectService.getAll();
		return NextResponse.json({
			success: true,
			data: projects,
		});
	} catch (error) {
		console.error('Get projects error:', error);
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}

export async function POST(request: NextRequest) {
	try {
		const token = request.headers.get('Authorization')?.replace('Bearer ', '');
		if (!token) {
			return NextResponse.json({ error: 'Authorization required' }, { status: 401 });
		}

		const decoded = verifyToken(token);
		if (!decoded || decoded.role !== 'admin') {
			return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
		}

		const data = await request.json();
		const requiredFields: Array<keyof Project> = ['title', 'fundingAgency'];

		for (const field of requiredFields) {
			if (!data[field] || `${data[field]}`.trim() === '') {
				return NextResponse.json(
					{ error: `${field} is required` },
					{ status: 400 },
				);
			}
		}

		if (!Number.isFinite(data.startYear) || !Number.isFinite(data.endYear)) {
			return NextResponse.json(
				{ error: 'startYear and endYear must be valid numbers' },
				{ status: 400 },
			);
		}

		if (data.startYear > data.endYear) {
			return NextResponse.json(
				{ error: 'startYear must be less than or equal to endYear' },
				{ status: 400 },
			);
		}

		const normalized: Partial<Project> = {
			...data,
			coreTechnologies: Array.isArray(data.coreTechnologies) ? data.coreTechnologies : [],
			applications: Array.isArray(data.applications) ? data.applications : [],
			developedMaterials: Array.isArray(data.developedMaterials) ? data.developedMaterials : [],
			totalBudget:
				typeof data.totalBudget === 'string' && data.totalBudget.trim().length > 0
					? data.totalBudget
					: '0',
		};

		const project = await projectService.create(normalized);

		return NextResponse.json({
			success: true,
			message: 'Project created successfully',
			data: project,
		});
	} catch (error) {
		console.error('Create project error:', error);
		return NextResponse.json(
			{ error: error instanceof Error ? error.message : 'Internal server error' },
			{ status: 500 },
		);
	}
}
