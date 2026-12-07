"""sync models with migrations

Revision ID: ae4aee3b90da
Revises: 20261208_005_measurements
Create Date: 2026-12-07 22:53:46.613750+00:00

"""

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

# revision identifiers, used by Alembic.
revision = "ae4aee3b90da"
down_revision = "20261208_005_measurements"
branch_labels = None
depends_on = None


def upgrade() -> None:
    previous_decision_enum = postgresql.ENUM(
        "granted", "revoked", name="previous_decision", create_type=False
    )
    new_decision_enum = postgresql.ENUM(
        "granted", "revoked", name="new_decision", create_type=False
    )
    previous_decision_enum.create(op.get_bind(), checkfirst=True)
    new_decision_enum.create(op.get_bind(), checkfirst=True)

    op.alter_column(
        "consent_documents",
        "type",
        existing_type=sa.VARCHAR(length=32),
        type_=sa.Enum(
            "account_terms",
            "health_data",
            "device_data",
            "ai_processing",
            "notifications",
            "family_sharing",
            name="consent_type",
            native_enum=False,
            create_constraint=True,
        ),
        existing_nullable=False,
    )
    op.alter_column(
        "consent_events",
        "consent_type",
        existing_type=sa.VARCHAR(length=32),
        type_=sa.Enum(
            "account_terms",
            "health_data",
            "device_data",
            "ai_processing",
            "notifications",
            "family_sharing",
            name="consent_event_type",
            native_enum=False,
            create_constraint=True,
        ),
        existing_nullable=False,
    )
    op.execute(
        "ALTER TABLE consent_events "
        "ALTER COLUMN previous_decision "
        "TYPE previous_decision USING previous_decision::text::previous_decision"
    )
    op.execute(
        "ALTER TABLE consent_events "
        "ALTER COLUMN new_decision "
        "TYPE new_decision USING new_decision::text::new_decision"
    )
    op.create_index(
        "ix_consent_events_user_type", "consent_events", ["user_id", "consent_type"], unique=False
    )
    op.alter_column(
        "consent_records",
        "consent_type",
        existing_type=sa.VARCHAR(length=32),
        type_=sa.Enum(
            "account_terms",
            "health_data",
            "device_data",
            "ai_processing",
            "notifications",
            "family_sharing",
            name="consent_type",
            native_enum=False,
            create_constraint=True,
        ),
        existing_nullable=False,
    )
    op.alter_column(
        "consent_records",
        "decision",
        existing_type=sa.VARCHAR(length=16),
        type_=sa.Enum("granted", "revoked", name="consent_decision", native_enum=False),
        existing_nullable=False,
    )


def downgrade() -> None:
    op.alter_column(
        "consent_records",
        "decision",
        existing_type=sa.Enum("granted", "revoked", name="consent_decision", native_enum=False),
        type_=sa.VARCHAR(length=16),
        existing_nullable=False,
    )
    op.alter_column(
        "consent_records",
        "consent_type",
        existing_type=sa.Enum(
            "account_terms",
            "health_data",
            "device_data",
            "ai_processing",
            "notifications",
            "family_sharing",
            name="consent_type",
            native_enum=False,
            create_constraint=True,
        ),
        type_=sa.VARCHAR(length=32),
        existing_nullable=False,
    )
    op.drop_index("ix_consent_events_user_type", table_name="consent_events")
    op.execute(
        "ALTER TABLE consent_events "
        "ALTER COLUMN new_decision TYPE VARCHAR(16) "
        "USING new_decision::text"
    )
    op.execute(
        "ALTER TABLE consent_events "
        "ALTER COLUMN previous_decision TYPE VARCHAR(16) "
        "USING previous_decision::text"
    )
    op.alter_column(
        "consent_events",
        "consent_type",
        existing_type=sa.Enum(
            "account_terms",
            "health_data",
            "device_data",
            "ai_processing",
            "notifications",
            "family_sharing",
            name="consent_event_type",
            native_enum=False,
            create_constraint=True,
        ),
        type_=sa.VARCHAR(length=32),
        existing_nullable=False,
    )
    op.alter_column(
        "consent_documents",
        "type",
        existing_type=sa.Enum(
            "account_terms",
            "health_data",
            "device_data",
            "ai_processing",
            "notifications",
            "family_sharing",
            name="consent_type",
            native_enum=False,
            create_constraint=True,
        ),
        type_=sa.VARCHAR(length=32),
        existing_nullable=False,
    )

    postgresql.ENUM(name="new_decision", create_type=False).drop(op.get_bind(), checkfirst=True)
    postgresql.ENUM(name="previous_decision", create_type=False).drop(
        op.get_bind(), checkfirst=True
    )
