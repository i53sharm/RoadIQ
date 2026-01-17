"""Add source column to road_images

Revision ID: 002_add_source
Revises: 001_initial
Create Date: 2024-01-02 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '002_add_source'
down_revision: Union[str, None] = '001_initial'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add source column to road_images table
    op.add_column(
        'road_images',
        sa.Column('source', sa.String(), nullable=True, server_default='upload')
    )


def downgrade() -> None:
    op.drop_column('road_images', 'source')
