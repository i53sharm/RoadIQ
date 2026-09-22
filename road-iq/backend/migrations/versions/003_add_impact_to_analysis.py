"""Add impact column to analysis_results

Revision ID: 003_add_impact
Revises: 002_add_source
Create Date: 2024-01-03 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '003_add_impact'
down_revision: Union[str, None] = '002_add_source'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add impact column to analysis_results table
    op.add_column(
        'analysis_results',
        sa.Column('impact', postgresql.JSONB(), nullable=True)
    )


def downgrade() -> None:
    op.drop_column('analysis_results', 'impact')
