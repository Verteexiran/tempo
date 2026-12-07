"""Add sid column to auth_sessions.

Revision ID: 20261208_003
Down Revision: 20261207_002
Branch Labels: None
Depends On: 20261207_002
"""

from __future__ import annotations

import sqlalchemy as sa

from alembic import op

revision = "20261208_003"
down_revision = "20261207_002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "auth_sessions",
        sa.Column(
            "sid",
            sa.Uuid(as_uuid=True),
            nullable=False,
            server_default=sa.text("gen_random_uuid()"),
        ),
    )
    # Make sid unique to prevent duplicate session IDs
    op.create_unique_constraint("uq_auth_sessions_sid", "auth_sessions", ["sid"])


def downgrade() -> None:
    op.drop_constraint("uq_auth_sessions_sid", "auth_sessions", type_="unique")
    op.drop_column("auth_sessions", "sid")
