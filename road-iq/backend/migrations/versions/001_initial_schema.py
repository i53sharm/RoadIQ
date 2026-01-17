"""Initial schema

Revision ID: 001_initial
Revises: 
Create Date: 2024-01-01 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '001_initial'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Create roads table
    op.create_table(
        'roads',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('name', sa.String(), nullable=True),
        sa.Column('city', sa.String(), nullable=True),
        sa.Column('lat', sa.Double(), nullable=True),
        sa.Column('lon', sa.Double(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
    )

    # Create road_images table
    op.create_table(
        'road_images',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('road_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('image_path', sa.String(), nullable=False),
        sa.Column('original_filename', sa.String(), nullable=False),
        sa.Column('lat', sa.Double(), nullable=True),
        sa.Column('lon', sa.Double(), nullable=True),
        sa.Column('captured_at', sa.DateTime(), nullable=True),
        sa.Column('uploaded_at', sa.DateTime(), nullable=False),
        sa.Column('width', sa.Double(), nullable=True),
        sa.Column('height', sa.Double(), nullable=True),
        sa.ForeignKeyConstraint(['road_id'], ['roads.id']),
    )

    # Create detections table
    op.create_table(
        'detections',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('image_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('label', sa.String(), nullable=False),
        sa.Column('confidence', sa.Double(), nullable=False),
        sa.Column('x1', sa.Double(), nullable=False),
        sa.Column('y1', sa.Double(), nullable=False),
        sa.Column('x2', sa.Double(), nullable=False),
        sa.Column('y2', sa.Double(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['image_id'], ['road_images.id']),
    )

    # Create analysis_results table
    op.create_table(
        'analysis_results',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('image_id', postgresql.UUID(as_uuid=True), nullable=False, unique=True),
        sa.Column('score', sa.Integer(), nullable=False),
        sa.Column('pothole_count', sa.Integer(), default=0),
        sa.Column('crack_count', sa.Integer(), default=0),
        sa.Column('lane_fade_count', sa.Integer(), default=0),
        sa.Column('patch_count', sa.Integer(), default=0),
        sa.Column('severity', sa.String(), nullable=False),
        sa.Column('recommendations', postgresql.JSONB(), nullable=False),
        sa.Column('model_version', sa.String(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['image_id'], ['road_images.id']),
    )

    # Create feedback table
    op.create_table(
        'feedback',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('image_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('detection_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('feedback_type', sa.String(), nullable=False),
        sa.Column('new_label', sa.String(), nullable=True),
        sa.Column('note', sa.String(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['image_id'], ['road_images.id']),
        sa.ForeignKeyConstraint(['detection_id'], ['detections.id']),
    )


def downgrade() -> None:
    op.drop_table('feedback')
    op.drop_table('analysis_results')
    op.drop_table('detections')
    op.drop_table('road_images')
    op.drop_table('roads')
