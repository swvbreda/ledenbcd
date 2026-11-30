export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      account_access_revocations: {
        Row: {
          operation_id: string
          revoked_at: string
          user_id: string
        }
        Insert: {
          operation_id: string
          revoked_at?: string
          user_id: string
        }
        Update: {
          operation_id?: string
          revoked_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_access_revocations_operation_id_fkey"
            columns: ["operation_id"]
            isOneToOne: false
            referencedRelation: "contact_removal_operations"
            referencedColumns: ["id"]
          },
        ]
      }
      address_book_contacts: {
        Row: {
          committees: string
          created_at: string
          department: string
          email: string
          id: string
          name: string
          note: string
          organization_id: string
          party: string
          phone: string
          policy_areas: string
          position: string
        }
        Insert: {
          committees?: string
          created_at?: string
          department?: string
          email?: string
          id?: string
          name: string
          note?: string
          organization_id: string
          party?: string
          phone?: string
          policy_areas?: string
          position?: string
        }
        Update: {
          committees?: string
          created_at?: string
          department?: string
          email?: string
          id?: string
          name?: string
          note?: string
          organization_id?: string
          party?: string
          phone?: string
          policy_areas?: string
          position?: string
        }
        Relationships: [
          {
            foreignKeyName: "address_book_contacts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "address_book_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      address_book_organizations: {
        Row: {
          abbreviation: string
          address: string
          category: string
          city: string
          created_at: string
          email: string
          id: string
          name: string
          note: string
          phone: string
          postal_code: string
          website: string
        }
        Insert: {
          abbreviation?: string
          address?: string
          category?: string
          city?: string
          created_at?: string
          email?: string
          id?: string
          name: string
          note?: string
          phone?: string
          postal_code?: string
          website?: string
        }
        Update: {
          abbreviation?: string
          address?: string
          category?: string
          city?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          note?: string
          phone?: string
          postal_code?: string
          website?: string
        }
        Relationships: []
      }
      advies_eligibility_attempts: {
        Row: {
          created_at: string
          id: number
          kind: string
          subject_hash: string
        }
        Insert: {
          created_at?: string
          id?: never
          kind: string
          subject_hash: string
        }
        Update: {
          created_at?: string
          id?: never
          kind?: string
          subject_hash?: string
        }
        Relationships: []
      }
      advies_eligibility_codes: {
        Row: {
          audience: string
          code_challenge: string
          code_hash: string
          consumed_at: string | null
          created_at: string
          expires_at: string
          id: string
          user_id: string
        }
        Insert: {
          audience: string
          code_challenge: string
          code_hash: string
          consumed_at?: string | null
          created_at?: string
          expires_at: string
          id?: string
          user_id: string
        }
        Update: {
          audience?: string
          code_challenge?: string
          code_hash?: string
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      agenda_confirmation_gate: {
        Row: {
          created_at: string
          email: string
          event_id: string
          first_channel: string | null
          id: string
          note: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          event_id: string
          first_channel?: string | null
          id?: string
          note?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          event_id?: string
          first_channel?: string | null
          id?: string
          note?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_confirmation_gate_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_events: {
        Row: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string
          created_by: string | null
          description: string | null
          document_path: string | null
          end_time: string | null
          event_date: string
          event_type: string
          external_event_id: string | null
          external_source: string | null
          external_synced_at: string | null
          id: string
          image_path: string | null
          is_published: boolean
          location: string | null
          max_seats: number | null
          meeting_url: string | null
          outlook_error: string | null
          outlook_event_id: string | null
          outlook_synced_at: string | null
          share_code: string | null
          start_time: string | null
          title: string
          updated_at: string
        }
        Insert: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          document_path?: string | null
          end_time?: string | null
          event_date: string
          event_type?: string
          external_event_id?: string | null
          external_source?: string | null
          external_synced_at?: string | null
          id?: string
          image_path?: string | null
          is_published?: boolean
          location?: string | null
          max_seats?: number | null
          meeting_url?: string | null
          outlook_error?: string | null
          outlook_event_id?: string | null
          outlook_synced_at?: string | null
          share_code?: string | null
          start_time?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          document_path?: string | null
          end_time?: string | null
          event_date?: string
          event_type?: string
          external_event_id?: string | null
          external_source?: string | null
          external_synced_at?: string | null
          id?: string
          image_path?: string | null
          is_published?: boolean
          location?: string | null
          max_seats?: number | null
          meeting_url?: string | null
          outlook_error?: string | null
          outlook_event_id?: string | null
          outlook_synced_at?: string | null
          share_code?: string | null
          start_time?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      agenda_guest_registrations: {
        Row: {
          created_at: string
          email: string
          event_id: string
          guests: number
          id: string
          naam: string
          note: string | null
          organisatie: string | null
          status: string
          telefoon: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          event_id: string
          guests?: number
          id?: string
          naam: string
          note?: string | null
          organisatie?: string | null
          status?: string
          telefoon?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          event_id?: string
          guests?: number
          id?: string
          naam?: string
          note?: string | null
          organisatie?: string | null
          status?: string
          telefoon?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_guest_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_invite_ledger: {
        Row: {
          channel: string
          email: string
          event_id: string
          id: string
          sent_at: string
          source: string | null
        }
        Insert: {
          channel: string
          email: string
          event_id: string
          id?: string
          sent_at?: string
          source?: string | null
        }
        Update: {
          channel?: string
          email?: string
          event_id?: string
          id?: string
          sent_at?: string
          source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agenda_invite_ledger_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_outlook_settings: {
        Row: {
          confirmation_channel: string
          id: boolean
          outlook_dispatch_enabled: boolean
          registration_sync_enabled: boolean
          updated_at: string
        }
        Insert: {
          confirmation_channel?: string
          id?: boolean
          outlook_dispatch_enabled?: boolean
          registration_sync_enabled?: boolean
          updated_at?: string
        }
        Update: {
          confirmation_channel?: string
          id?: boolean
          outlook_dispatch_enabled?: boolean
          registration_sync_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      agenda_participant_mail_batches: {
        Row: {
          attachments: Json
          body: string
          created_at: string
          created_by: string
          event_id: string
          id: string
          subject: string
        }
        Insert: {
          attachments?: Json
          body: string
          created_at?: string
          created_by: string
          event_id: string
          id: string
          subject: string
        }
        Update: {
          attachments?: Json
          body?: string
          created_at?: string
          created_by?: string
          event_id?: string
          id?: string
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_participant_mail_batches_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_participant_mail_sends: {
        Row: {
          batch_id: string
          created_at: string
          email: string
          event_id: string
          id: string
          naam: string | null
          note: string | null
          status: string
          updated_at: string
        }
        Insert: {
          batch_id: string
          created_at?: string
          email: string
          event_id: string
          id?: string
          naam?: string | null
          note?: string | null
          status: string
          updated_at?: string
        }
        Update: {
          batch_id?: string
          created_at?: string
          email?: string
          event_id?: string
          id?: string
          naam?: string | null
          note?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_participant_mail_sends_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "agenda_participant_mail_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_registrations: {
        Row: {
          attendee_names: string[]
          board_member_id: string | null
          contact_email: string | null
          contact_name: string | null
          created_at: string
          event_id: string
          guests: number
          id: string
          member_id: number | null
          note: string | null
          outlook_attendee_email: string | null
          outlook_error: string | null
          outlook_state: string | null
          registered_by: string | null
          updated_at: string
        }
        Insert: {
          attendee_names?: string[]
          board_member_id?: string | null
          contact_email?: string | null
          contact_name?: string | null
          created_at?: string
          event_id: string
          guests?: number
          id?: string
          member_id?: number | null
          note?: string | null
          outlook_attendee_email?: string | null
          outlook_error?: string | null
          outlook_state?: string | null
          registered_by?: string | null
          updated_at?: string
        }
        Update: {
          attendee_names?: string[]
          board_member_id?: string | null
          contact_email?: string | null
          contact_name?: string | null
          created_at?: string
          event_id?: string
          guests?: number
          id?: string
          member_id?: number | null
          note?: string | null
          outlook_attendee_email?: string | null
          outlook_error?: string | null
          outlook_state?: string | null
          registered_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_registrations_board_member_id_fkey"
            columns: ["board_member_id"]
            isOneToOne: false
            referencedRelation: "board_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
        ]
      }
      announcement_project_links: {
        Row: {
          announcement_id: string
          created_at: string
          dossier_id: string | null
          id: string
          project_id: string
        }
        Insert: {
          announcement_id: string
          created_at?: string
          dossier_id?: string | null
          id?: string
          project_id: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          dossier_id?: string | null
          id?: string
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_project_links_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "member_announcements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcement_project_links_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossier_register"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcement_project_links_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "internal_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_statement_uploads: {
        Row: {
          closing_balance: number | null
          created_at: string
          file_name: string
          id: string
          imported_by: string
          opening_balance: number | null
          year: number
        }
        Insert: {
          closing_balance?: number | null
          created_at?: string
          file_name: string
          id?: string
          imported_by: string
          opening_balance?: number | null
          year: number
        }
        Update: {
          closing_balance?: number | null
          created_at?: string
          file_name?: string
          id?: string
          imported_by?: string
          opening_balance?: number | null
          year?: number
        }
        Relationships: []
      }
      bank_transactions: {
        Row: {
          amount: number
          counterparty: string | null
          created_at: string
          description: string | null
          direction: string
          dossier: string | null
          id: string
          invoice_reference: string | null
          line_item_id: string | null
          row_hash: string
          row_index: number
          transaction_date: string | null
          upload_id: string
          year: number
        }
        Insert: {
          amount?: number
          counterparty?: string | null
          created_at?: string
          description?: string | null
          direction: string
          dossier?: string | null
          id?: string
          invoice_reference?: string | null
          line_item_id?: string | null
          row_hash: string
          row_index?: number
          transaction_date?: string | null
          upload_id: string
          year: number
        }
        Update: {
          amount?: number
          counterparty?: string | null
          created_at?: string
          description?: string | null
          direction?: string
          dossier?: string | null
          id?: string
          invoice_reference?: string | null
          line_item_id?: string | null
          row_hash?: string
          row_index?: number
          transaction_date?: string | null
          upload_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "bank_transactions_upload_id_fkey"
            columns: ["upload_id"]
            isOneToOne: false
            referencedRelation: "bank_statement_uploads"
            referencedColumns: ["id"]
          },
        ]
      }
      bcd_documenten_rate: {
        Row: {
          hits: number
          user_id: string
          window_start: string
        }
        Insert: {
          hits?: number
          user_id: string
          window_start?: string
        }
        Update: {
          hits?: number
          user_id?: string
          window_start?: string
        }
        Relationships: []
      }
      beleidsmonitor_dossiers: {
        Row: {
          created_at: string
          data: Json
          extern_id: string | null
          fetched_at: string
          gemeente: string | null
          id: string
          member_id: number | null
          naam: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          data?: Json
          extern_id?: string | null
          fetched_at?: string
          gemeente?: string | null
          id?: string
          member_id?: number | null
          naam?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          data?: Json
          extern_id?: string | null
          fetched_at?: string
          gemeente?: string | null
          id?: string
          member_id?: number | null
          naam?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      beleidsmonitor_sync_state: {
        Row: {
          id: number
          last_error: string | null
          last_pull_at: string | null
          last_pull_count: number
          last_push_at: string | null
          last_push_count: number
          last_status: string | null
          updated_at: string
        }
        Insert: {
          id?: number
          last_error?: string | null
          last_pull_at?: string | null
          last_pull_count?: number
          last_push_at?: string | null
          last_push_count?: number
          last_status?: string | null
          updated_at?: string
        }
        Update: {
          id?: number
          last_error?: string | null
          last_pull_at?: string | null
          last_pull_count?: number
          last_push_at?: string | null
          last_push_count?: number
          last_status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      benefit_images: {
        Row: {
          benefit_id: string
          caption: string | null
          created_at: string
          id: string
          image_path: string
          sort_order: number
        }
        Insert: {
          benefit_id: string
          caption?: string | null
          created_at?: string
          id?: string
          image_path: string
          sort_order?: number
        }
        Update: {
          benefit_id?: string
          caption?: string | null
          created_at?: string
          id?: string
          image_path?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "benefit_images_benefit_id_fkey"
            columns: ["benefit_id"]
            isOneToOne: false
            referencedRelation: "member_benefits"
            referencedColumns: ["id"]
          },
        ]
      }
      board_members: {
        Row: {
          bond_email: string | null
          coffeeshop: string | null
          coffeeshop_plaats: string | null
          created_at: string
          email: string | null
          functie: string
          geboortedatum: string | null
          id: string
          lid_id: number | null
          lid_ids: number[] | null
          naam: string
          prive_adres: string | null
          prive_plaats: string | null
          prive_postcode: string | null
          sort_order: number
          telefoon: string | null
          type: string
          updated_at: string
        }
        Insert: {
          bond_email?: string | null
          coffeeshop?: string | null
          coffeeshop_plaats?: string | null
          created_at?: string
          email?: string | null
          functie: string
          geboortedatum?: string | null
          id?: string
          lid_id?: number | null
          lid_ids?: number[] | null
          naam: string
          prive_adres?: string | null
          prive_plaats?: string | null
          prive_postcode?: string | null
          sort_order?: number
          telefoon?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          bond_email?: string | null
          coffeeshop?: string | null
          coffeeshop_plaats?: string | null
          created_at?: string
          email?: string | null
          functie?: string
          geboortedatum?: string | null
          id?: string
          lid_id?: number | null
          lid_ids?: number[] | null
          naam?: string
          prive_adres?: string | null
          prive_plaats?: string | null
          prive_postcode?: string | null
          sort_order?: number
          telefoon?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      board_minutes_action_assignees: {
        Row: {
          action_id: string
          user_id: string
        }
        Insert: {
          action_id: string
          user_id: string
        }
        Update: {
          action_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "board_minutes_action_assignees_action_id_fkey"
            columns: ["action_id"]
            isOneToOne: false
            referencedRelation: "board_minutes_action_links"
            referencedColumns: ["id"]
          },
        ]
      }
      board_minutes_action_board_members: {
        Row: {
          action_id: string
          board_member_id: string
          name: string
          user_id: string | null
        }
        Insert: {
          action_id: string
          board_member_id: string
          name: string
          user_id?: string | null
        }
        Update: {
          action_id?: string
          board_member_id?: string
          name?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "board_minutes_action_board_members_action_id_fkey"
            columns: ["action_id"]
            isOneToOne: false
            referencedRelation: "board_minutes_action_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "board_minutes_action_board_members_board_member_id_fkey"
            columns: ["board_member_id"]
            isOneToOne: false
            referencedRelation: "board_members"
            referencedColumns: ["id"]
          },
        ]
      }
      board_minutes_action_links: {
        Row: {
          collective_board: boolean
          created_at: string
          id: string
          manual_assignment: boolean
          meeting_id: string
          needs_assignment: boolean
          task_id: string | null
        }
        Insert: {
          collective_board?: boolean
          created_at?: string
          id?: string
          manual_assignment?: boolean
          meeting_id: string
          needs_assignment?: boolean
          task_id?: string | null
        }
        Update: {
          collective_board?: boolean
          created_at?: string
          id?: string
          manual_assignment?: boolean
          meeting_id?: string
          needs_assignment?: boolean
          task_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "board_minutes_action_links_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "board_minutes_meetings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "board_minutes_action_links_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: true
            referencedRelation: "internal_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      board_minutes_action_versions: {
        Row: {
          action: string
          action_id: string
          deadline: string
          owner: string
          row_index: number
          version_id: string
        }
        Insert: {
          action: string
          action_id: string
          deadline: string
          owner: string
          row_index: number
          version_id: string
        }
        Update: {
          action?: string
          action_id?: string
          deadline?: string
          owner?: string
          row_index?: number
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "board_minutes_action_versions_action_id_fkey"
            columns: ["action_id"]
            isOneToOne: false
            referencedRelation: "board_minutes_action_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "board_minutes_action_versions_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "board_minutes_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      board_minutes_adoptions: {
        Row: {
          adopted_at: string
          adopted_by: string
          confirmation_origin: string | null
          id: string
          version_id: string
        }
        Insert: {
          adopted_at?: string
          adopted_by: string
          confirmation_origin?: string | null
          id?: string
          version_id: string
        }
        Update: {
          adopted_at?: string
          adopted_by?: string
          confirmation_origin?: string | null
          id?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "board_minutes_adoptions_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: true
            referencedRelation: "board_minutes_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      board_minutes_files: {
        Row: {
          created_at: string
          created_by: string
          id: string
          original_name: string
          path: string
          sha256: string
          size_bytes: number
          version_id: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          original_name: string
          path: string
          sha256: string
          size_bytes: number
          version_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          original_name?: string
          path?: string
          sha256?: string
          size_bytes?: number
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "board_minutes_files_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "board_minutes_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      board_minutes_import_details: {
        Row: {
          created_at: string
          created_by: string
          details: Json
          source_text: string
          version_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string
          details: Json
          source_text?: string
          version_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          details?: Json
          source_text?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "board_minutes_import_details_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: true
            referencedRelation: "board_minutes_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      board_minutes_meetings: {
        Row: {
          category: string
          created_at: string
          created_by: string
          date_known: boolean
          id: string
          meeting_year: number | null
          source: string
          source_id: string
          subcategory: string | null
          tasks_enabled: boolean
        }
        Insert: {
          category?: string
          created_at?: string
          created_by: string
          date_known?: boolean
          id?: string
          meeting_year?: number | null
          source: string
          source_id: string
          subcategory?: string | null
          tasks_enabled?: boolean
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string
          date_known?: boolean
          id?: string
          meeting_year?: number | null
          source?: string
          source_id?: string
          subcategory?: string | null
          tasks_enabled?: boolean
        }
        Relationships: []
      }
      board_minutes_versions: {
        Row: {
          actions: Json
          content_hash: string
          created_at: string
          created_by: string
          decisions: Json
          id: string
          meeting_date: string
          meeting_id: string
          report: string
          source_url: string | null
          title: string
          version: number
        }
        Insert: {
          actions?: Json
          content_hash: string
          created_at?: string
          created_by: string
          decisions?: Json
          id?: string
          meeting_date: string
          meeting_id: string
          report?: string
          source_url?: string | null
          title: string
          version: number
        }
        Update: {
          actions?: Json
          content_hash?: string
          created_at?: string
          created_by?: string
          decisions?: Json
          id?: string
          meeting_date?: string
          meeting_id?: string
          report?: string
          source_url?: string | null
          title?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "board_minutes_versions_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "board_minutes_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_balance_items: {
        Row: {
          amount: number
          created_at: string
          id: string
          name: string
          section: string
          side: string
          sort_order: number
          updated_at: string
          year: number
        }
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          name: string
          section?: string
          side?: string
          sort_order?: number
          updated_at?: string
          year: number
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          name?: string
          section?: string
          side?: string
          sort_order?: number
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      budget_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
          updated_at: string
          year: number
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
          year: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      budget_expenses: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          creditor_name: string | null
          description: string | null
          direction: string
          dossier: string | null
          expense_date: string | null
          external_id: string | null
          id: string
          invoice_reference: string | null
          line_item_id: string
          paid: boolean
          paid_date: string | null
          pdf_file_path: string | null
          source: string
        }
        Insert: {
          amount?: number
          created_at?: string
          created_by: string
          creditor_name?: string | null
          description?: string | null
          direction?: string
          dossier?: string | null
          expense_date?: string | null
          external_id?: string | null
          id?: string
          invoice_reference?: string | null
          line_item_id: string
          paid?: boolean
          paid_date?: string | null
          pdf_file_path?: string | null
          source?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          creditor_name?: string | null
          description?: string | null
          direction?: string
          dossier?: string | null
          expense_date?: string | null
          external_id?: string | null
          id?: string
          invoice_reference?: string | null
          line_item_id?: string
          paid?: boolean
          paid_date?: string | null
          pdf_file_path?: string | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_expenses_line_item_id_fkey"
            columns: ["line_item_id"]
            isOneToOne: false
            referencedRelation: "budget_line_items"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_line_items: {
        Row: {
          budgeted_amount: number
          category_id: string
          created_at: string
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          budgeted_amount?: number
          category_id: string
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          budgeted_amount?: number
          category_id?: string
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_line_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "budget_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_notes: {
        Row: {
          created_at: string
          created_by: string
          id: string
          note: string
          year: number
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          note: string
          year: number
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          note?: string
          year?: number
        }
        Relationships: []
      }
      budget_year_settings: {
        Row: {
          budgeted_member_count: number
          contribution_amount: number
          created_at: string
          expense_source_preference: string
          id: string
          updated_at: string
          year: number
        }
        Insert: {
          budgeted_member_count?: number
          contribution_amount?: number
          created_at?: string
          expense_source_preference?: string
          id?: string
          updated_at?: string
          year: number
        }
        Update: {
          budgeted_member_count?: number
          contribution_amount?: number
          created_at?: string
          expense_source_preference?: string
          id?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      coffeeshop_member_links: {
        Row: {
          bevestigd_door: string | null
          bevestigd_op: string | null
          created_at: string
          id: string
          location_key: string | null
          match_reden: string | null
          match_score: number
          member_id: number
          register_id: string
          status: string
          updated_at: string
        }
        Insert: {
          bevestigd_door?: string | null
          bevestigd_op?: string | null
          created_at?: string
          id?: string
          location_key?: string | null
          match_reden?: string | null
          match_score?: number
          member_id: number
          register_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          bevestigd_door?: string | null
          bevestigd_op?: string | null
          created_at?: string
          id?: string
          location_key?: string | null
          match_reden?: string | null
          match_score?: number
          member_id?: number
          register_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coffeeshop_member_links_register_id_fkey"
            columns: ["register_id"]
            isOneToOne: false
            referencedRelation: "coffeeshop_register"
            referencedColumns: ["id"]
          },
        ]
      }
      coffeeshop_register: {
        Row: {
          bag_pand_id: string | null
          bag_verblijfsobject_id: string | null
          bron_id: string
          bron_schema_version: string | null
          controle_nodig_bron: boolean | null
          created_at: string
          einddatum: string | null
          exploitant: string | null
          exploitatie_status_bron: string | null
          gemeente: string | null
          huisnummer: string | null
          huisnummer_toevoeging: string | null
          id: string
          is_baseline_shop_bron: boolean | null
          kvk_checked_at: string | null
          kvk_nummer: string | null
          kvk_oprichtingsdatum: string | null
          kvk_vestiging_checked_at: string | null
          kvk_vestiging_datum: string | null
          kvk_vestigingsnummer: string | null
          latitude: number | null
          lid_exploitant: string | null
          lid_kvk_nummer: string | null
          lid_opgave_bijgewerkt_op: string | null
          lid_opgave_member_id: number | null
          lid_vergunninghouder: string | null
          logo_bron: string | null
          logo_gecontroleerd: boolean
          logo_gecontroleerd_door: string | null
          logo_gecontroleerd_op: string | null
          logo_pad: string | null
          logo_url: string | null
          longitude: number | null
          naam: string
          oprichtingsdatum: string | null
          oprichtingsdatum_bron: string | null
          plaats: string | null
          postcode: string | null
          provincie: string | null
          raw: Json
          shopcode: string | null
          socials: Json | null
          status: string
          straat: string | null
          synced_at: string
          telefoon: string | null
          telt_mee: boolean | null
          uitsluitreden: string | null
          updated_at: string
          vergunninghouder: string | null
          vergunningnummer: string | null
          vergunningverlening: string | null
          verrijkt_op: string | null
          vervallen: boolean
          web_checked_at: string | null
          website: string | null
        }
        Insert: {
          bag_pand_id?: string | null
          bag_verblijfsobject_id?: string | null
          bron_id: string
          bron_schema_version?: string | null
          controle_nodig_bron?: boolean | null
          created_at?: string
          einddatum?: string | null
          exploitant?: string | null
          exploitatie_status_bron?: string | null
          gemeente?: string | null
          huisnummer?: string | null
          huisnummer_toevoeging?: string | null
          id?: string
          is_baseline_shop_bron?: boolean | null
          kvk_checked_at?: string | null
          kvk_nummer?: string | null
          kvk_oprichtingsdatum?: string | null
          kvk_vestiging_checked_at?: string | null
          kvk_vestiging_datum?: string | null
          kvk_vestigingsnummer?: string | null
          latitude?: number | null
          lid_exploitant?: string | null
          lid_kvk_nummer?: string | null
          lid_opgave_bijgewerkt_op?: string | null
          lid_opgave_member_id?: number | null
          lid_vergunninghouder?: string | null
          logo_bron?: string | null
          logo_gecontroleerd?: boolean
          logo_gecontroleerd_door?: string | null
          logo_gecontroleerd_op?: string | null
          logo_pad?: string | null
          logo_url?: string | null
          longitude?: number | null
          naam: string
          oprichtingsdatum?: string | null
          oprichtingsdatum_bron?: string | null
          plaats?: string | null
          postcode?: string | null
          provincie?: string | null
          raw?: Json
          shopcode?: string | null
          socials?: Json | null
          status?: string
          straat?: string | null
          synced_at?: string
          telefoon?: string | null
          telt_mee?: boolean | null
          uitsluitreden?: string | null
          updated_at?: string
          vergunninghouder?: string | null
          vergunningnummer?: string | null
          vergunningverlening?: string | null
          verrijkt_op?: string | null
          vervallen?: boolean
          web_checked_at?: string | null
          website?: string | null
        }
        Update: {
          bag_pand_id?: string | null
          bag_verblijfsobject_id?: string | null
          bron_id?: string
          bron_schema_version?: string | null
          controle_nodig_bron?: boolean | null
          created_at?: string
          einddatum?: string | null
          exploitant?: string | null
          exploitatie_status_bron?: string | null
          gemeente?: string | null
          huisnummer?: string | null
          huisnummer_toevoeging?: string | null
          id?: string
          is_baseline_shop_bron?: boolean | null
          kvk_checked_at?: string | null
          kvk_nummer?: string | null
          kvk_oprichtingsdatum?: string | null
          kvk_vestiging_checked_at?: string | null
          kvk_vestiging_datum?: string | null
          kvk_vestigingsnummer?: string | null
          latitude?: number | null
          lid_exploitant?: string | null
          lid_kvk_nummer?: string | null
          lid_opgave_bijgewerkt_op?: string | null
          lid_opgave_member_id?: number | null
          lid_vergunninghouder?: string | null
          logo_bron?: string | null
          logo_gecontroleerd?: boolean
          logo_gecontroleerd_door?: string | null
          logo_gecontroleerd_op?: string | null
          logo_pad?: string | null
          logo_url?: string | null
          longitude?: number | null
          naam?: string
          oprichtingsdatum?: string | null
          oprichtingsdatum_bron?: string | null
          plaats?: string | null
          postcode?: string | null
          provincie?: string | null
          raw?: Json
          shopcode?: string | null
          socials?: Json | null
          status?: string
          straat?: string | null
          synced_at?: string
          telefoon?: string | null
          telt_mee?: boolean | null
          uitsluitreden?: string | null
          updated_at?: string
          vergunninghouder?: string | null
          vergunningnummer?: string | null
          vergunningverlening?: string | null
          verrijkt_op?: string | null
          vervallen?: boolean
          web_checked_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      coffeeshop_register_sync_state: {
        Row: {
          error_message: string | null
          id: number
          last_push_at: string | null
          last_run_at: string | null
          last_status: string | null
          last_trigger: string | null
          links_proposed: number
          shops_synced: number
          ubo_synced: number
          updated_at: string
        }
        Insert: {
          error_message?: string | null
          id?: number
          last_push_at?: string | null
          last_run_at?: string | null
          last_status?: string | null
          last_trigger?: string | null
          links_proposed?: number
          shops_synced?: number
          ubo_synced?: number
          updated_at?: string
        }
        Update: {
          error_message?: string | null
          id?: number
          last_push_at?: string | null
          last_run_at?: string | null
          last_status?: string | null
          last_trigger?: string | null
          links_proposed?: number
          shops_synced?: number
          ubo_synced?: number
          updated_at?: string
        }
        Relationships: []
      }
      coffeeshop_register_ubo: {
        Row: {
          betrouwbaarheid: string | null
          created_at: string
          id: string
          is_uiteindelijk: boolean
          kvk_nummer: string | null
          naam: string
          niveau: number
          register_id: string
          soort: string
          toelichting: string | null
          updated_at: string
        }
        Insert: {
          betrouwbaarheid?: string | null
          created_at?: string
          id?: string
          is_uiteindelijk?: boolean
          kvk_nummer?: string | null
          naam: string
          niveau?: number
          register_id: string
          soort?: string
          toelichting?: string | null
          updated_at?: string
        }
        Update: {
          betrouwbaarheid?: string | null
          created_at?: string
          id?: string
          is_uiteindelijk?: boolean
          kvk_nummer?: string | null
          naam?: string
          niveau?: number
          register_id?: string
          soort?: string
          toelichting?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coffeeshop_register_ubo_register_id_fkey"
            columns: ["register_id"]
            isOneToOne: false
            referencedRelation: "coffeeshop_register"
            referencedColumns: ["id"]
          },
        ]
      }
      community_self_links: {
        Row: {
          city: string | null
          coffeeshop_name: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          member_id: number | null
          note: string | null
          participant_id: string | null
          phone: string
          processed_at: string | null
          processed_by: string | null
          status: string
          updated_at: string
          whatsapp_name: string | null
        }
        Insert: {
          city?: string | null
          coffeeshop_name?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          member_id?: number | null
          note?: string | null
          participant_id?: string | null
          phone: string
          processed_at?: string | null
          processed_by?: string | null
          status?: string
          updated_at?: string
          whatsapp_name?: string | null
        }
        Update: {
          city?: string | null
          coffeeshop_name?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          member_id?: number | null
          note?: string | null
          participant_id?: string | null
          phone?: string
          processed_at?: string | null
          processed_by?: string | null
          status?: string
          updated_at?: string
          whatsapp_name?: string | null
        }
        Relationships: []
      }
      contact_removal_operations: {
        Row: {
          account_ids: string[]
          actor_id: string
          after_data: Json
          before_data: Json
          completed_at: string | null
          created_at: string
          emails: string[]
          id: string
          member_id: number
          status: string
        }
        Insert: {
          account_ids?: string[]
          actor_id: string
          after_data: Json
          before_data: Json
          completed_at?: string | null
          created_at?: string
          emails?: string[]
          id?: string
          member_id: number
          status?: string
        }
        Update: {
          account_ids?: string[]
          actor_id?: string
          after_data?: Json
          before_data?: Json
          completed_at?: string | null
          created_at?: string
          emails?: string[]
          id?: string
          member_id?: number
          status?: string
        }
        Relationships: []
      }
      contribution_bank_links: {
        Row: {
          bank_transaction_id: string
          batch: string | null
          contribution_id: string
          created_at: string
          evidence: string
          id: string
        }
        Insert: {
          bank_transaction_id: string
          batch?: string | null
          contribution_id: string
          created_at?: string
          evidence?: string
          id?: string
        }
        Update: {
          bank_transaction_id?: string
          batch?: string | null
          contribution_id?: string
          created_at?: string
          evidence?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contribution_bank_links_bank_transaction_id_fkey"
            columns: ["bank_transaction_id"]
            isOneToOne: true
            referencedRelation: "bank_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contribution_bank_links_contribution_id_fkey"
            columns: ["contribution_id"]
            isOneToOne: true
            referencedRelation: "member_contributions"
            referencedColumns: ["id"]
          },
        ]
      }
      contribution_exemptions: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          member_id: number
          reason: string
          source: string
          year: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          member_id: number
          reason: string
          source: string
          year: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          member_id?: number
          reason?: string
          source?: string
          year?: number
        }
        Relationships: []
      }
      contribution_invoices: {
        Row: {
          amount: number | null
          created_at: string
          id: string
          invoice_date: string | null
          invoice_file_path: string | null
          invoice_number: string | null
          member_id: number
          year: number
        }
        Insert: {
          amount?: number | null
          created_at?: string
          id?: string
          invoice_date?: string | null
          invoice_file_path?: string | null
          invoice_number?: string | null
          member_id: number
          year: number
        }
        Update: {
          amount?: number | null
          created_at?: string
          id?: string
          invoice_date?: string | null
          invoice_file_path?: string | null
          invoice_number?: string | null
          member_id?: number
          year?: number
        }
        Relationships: []
      }
      contribution_payments: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          id: string
          installment_count: number
          installment_number: number
          member_id: number
          paid_at: string | null
          payment_method: string
          status: string
          stripe_environment: string | null
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          updated_at: string
          year: number
        }
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          id?: string
          installment_count?: number
          installment_number?: number
          member_id: number
          paid_at?: string | null
          payment_method?: string
          status?: string
          stripe_environment?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string
          year: number
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          installment_count?: number
          installment_number?: number
          member_id?: number
          paid_at?: string | null
          payment_method?: string
          status?: string
          stripe_environment?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      declaration_notifications: {
        Row: {
          created_at: string
          declaration_id: string
          event_key: string
          id: string
          lease_until: string | null
          lock_token: string | null
          push_attempts: number
          push_error: string | null
          push_last_attempt_at: string | null
          push_sent: number
          push_status: string
          push_total: number
          recipient_id: string
          submission_no: number
        }
        Insert: {
          created_at?: string
          declaration_id: string
          event_key: string
          id?: string
          lease_until?: string | null
          lock_token?: string | null
          push_attempts?: number
          push_error?: string | null
          push_last_attempt_at?: string | null
          push_sent?: number
          push_status?: string
          push_total?: number
          recipient_id: string
          submission_no: number
        }
        Update: {
          created_at?: string
          declaration_id?: string
          event_key?: string
          id?: string
          lease_until?: string | null
          lock_token?: string | null
          push_attempts?: number
          push_error?: string | null
          push_last_attempt_at?: string | null
          push_sent?: number
          push_status?: string
          push_total?: number
          recipient_id?: string
          submission_no?: number
        }
        Relationships: [
          {
            foreignKeyName: "declaration_notifications_declaration_id_fkey"
            columns: ["declaration_id"]
            isOneToOne: false
            referencedRelation: "internal_declarations"
            referencedColumns: ["id"]
          },
        ]
      }
      declaration_payment_confirmations: {
        Row: {
          batch: string | null
          confirmed_at: string
          confirmed_by: string | null
          declaration_id: string
          note: string | null
          source: string
        }
        Insert: {
          batch?: string | null
          confirmed_at?: string
          confirmed_by?: string | null
          declaration_id: string
          note?: string | null
          source: string
        }
        Update: {
          batch?: string | null
          confirmed_at?: string
          confirmed_by?: string | null
          declaration_id?: string
          note?: string | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "declaration_payment_confirmations_declaration_id_fkey"
            columns: ["declaration_id"]
            isOneToOne: true
            referencedRelation: "internal_declarations"
            referencedColumns: ["id"]
          },
        ]
      }
      declaration_push_settings: {
        Row: {
          enabled: boolean
          id: boolean
          scheduler_armed: boolean
          updated_at: string
        }
        Insert: {
          enabled?: boolean
          id?: boolean
          scheduler_armed?: boolean
          updated_at?: string
        }
        Update: {
          enabled?: boolean
          id?: boolean
          scheduler_armed?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      dossier_finance_aliases: {
        Row: {
          created_at: string
          created_by: string | null
          dossier_id: string
          id: string
          label: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          dossier_id: string
          id?: string
          label: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          dossier_id?: string
          id?: string
          label?: string
        }
        Relationships: [
          {
            foreignKeyName: "dossier_finance_aliases_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossier_register"
            referencedColumns: ["id"]
          },
        ]
      }
      dossier_project_links: {
        Row: {
          created_at: string
          created_by: string | null
          created_origin: string
          dossier_id: string
          id: string
          project_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          created_origin?: string
          dossier_id: string
          id?: string
          project_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          created_origin?: string
          dossier_id?: string
          id?: string
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dossier_project_links_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossier_register"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dossier_project_links_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "internal_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      dossier_register: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          id: string
          jaarplan_kind: string | null
          jaarplan_pages: string | null
          jaarplan_section: string | null
          name: string
          note: string | null
          parent_id: string | null
          project_hidden_at: string | null
          seed_key: string | null
          sort_order: number
          status_date: string | null
          status_summary: string | null
        }
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          jaarplan_kind?: string | null
          jaarplan_pages?: string | null
          jaarplan_section?: string | null
          name: string
          note?: string | null
          parent_id?: string | null
          project_hidden_at?: string | null
          seed_key?: string | null
          sort_order?: number
          status_date?: string | null
          status_summary?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          jaarplan_kind?: string | null
          jaarplan_pages?: string | null
          jaarplan_section?: string | null
          name?: string
          note?: string | null
          parent_id?: string | null
          project_hidden_at?: string | null
          seed_key?: string | null
          sort_order?: number
          status_date?: string | null
          status_summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dossier_register_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "dossier_register"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          body: string
          key: string
          subject: string
          updated_at: string
        }
        Insert: {
          body: string
          key: string
          subject: string
          updated_at?: string
        }
        Update: {
          body?: string
          key?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      expense_documents: {
        Row: {
          created_at: string
          dossier: string | null
          entry_key: string
          file_name: string
          file_path: string
          id: string
          invoice_reference: string | null
          mime_type: string | null
          source: string
          uploaded_by: string | null
          year: number | null
        }
        Insert: {
          created_at?: string
          dossier?: string | null
          entry_key: string
          file_name: string
          file_path: string
          id?: string
          invoice_reference?: string | null
          mime_type?: string | null
          source?: string
          uploaded_by?: string | null
          year?: number | null
        }
        Update: {
          created_at?: string
          dossier?: string | null
          entry_key?: string
          file_name?: string
          file_path?: string
          id?: string
          invoice_reference?: string | null
          mime_type?: string | null
          source?: string
          uploaded_by?: string | null
          year?: number | null
        }
        Relationships: []
      }
      expense_dossier_splits: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          dossier: string
          entry_key: string
          id: string
          year: number | null
        }
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          dossier: string
          entry_key: string
          id?: string
          year?: number | null
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          dossier?: string
          entry_key?: string
          id?: string
          year?: number | null
        }
        Relationships: []
      }
      external_org_contacts: {
        Row: {
          created_at: string
          email: string | null
          id: string
          name: string
          org_id: string
          phone: string | null
          role: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          name: string
          org_id: string
          phone?: string | null
          role?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          org_id?: string
          phone?: string | null
          role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "external_org_contacts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "external_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      external_org_users: {
        Row: {
          created_at: string
          id: string
          org_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          org_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          org_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_org_users_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "external_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      external_organizations: {
        Row: {
          address: string | null
          approved: boolean
          approved_at: string | null
          approved_by: string | null
          city: string | null
          contact_email: string | null
          contact_name: string | null
          created_at: string
          description: string | null
          id: string
          kvk: string | null
          logo_path: string | null
          name: string
          notes: string | null
          phone: string | null
          postcode: string | null
          type: string
          website: string | null
        }
        Insert: {
          address?: string | null
          approved?: boolean
          approved_at?: string | null
          approved_by?: string | null
          city?: string | null
          contact_email?: string | null
          contact_name?: string | null
          created_at?: string
          description?: string | null
          id?: string
          kvk?: string | null
          logo_path?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          postcode?: string | null
          type?: string
          website?: string | null
        }
        Update: {
          address?: string | null
          approved?: boolean
          approved_at?: string | null
          approved_by?: string | null
          city?: string | null
          contact_email?: string | null
          contact_name?: string | null
          created_at?: string
          description?: string | null
          id?: string
          kvk?: string | null
          logo_path?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          postcode?: string | null
          type?: string
          website?: string | null
        }
        Relationships: []
      }
      faq_items: {
        Row: {
          answer: string
          audience: Database["public"]["Enums"]["faq_audience"]
          created_at: string
          id: string
          is_published: boolean
          question: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          answer: string
          audience?: Database["public"]["Enums"]["faq_audience"]
          created_at?: string
          id?: string
          is_published?: boolean
          question: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          answer?: string
          audience?: Database["public"]["Enums"]["faq_audience"]
          created_at?: string
          id?: string
          is_published?: boolean
          question?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      finance_repair_snapshots: {
        Row: {
          action: string
          batch: string
          before_row: Json | null
          created_at: string
          id: string
          row_key: string
          table_name: string
        }
        Insert: {
          action: string
          batch: string
          before_row?: Json | null
          created_at?: string
          id?: string
          row_key: string
          table_name: string
        }
        Update: {
          action?: string
          batch?: string
          before_row?: Json | null
          created_at?: string
          id?: string
          row_key?: string
          table_name?: string
        }
        Relationships: []
      }
      finance_todos: {
        Row: {
          assigned_to: string
          completed_at: string | null
          created_at: string
          description: string | null
          due_date: string | null
          file_path: string | null
          id: string
          member_id: number | null
          notes: string | null
          notes_by: string | null
          reference_id: string | null
          status: string
          title: string
          todo_type: string
          updated_at: string
          year: number
        }
        Insert: {
          assigned_to?: string
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          file_path?: string | null
          id?: string
          member_id?: number | null
          notes?: string | null
          notes_by?: string | null
          reference_id?: string | null
          status?: string
          title: string
          todo_type?: string
          updated_at?: string
          year?: number
        }
        Update: {
          assigned_to?: string
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          file_path?: string | null
          id?: string
          member_id?: number | null
          notes?: string | null
          notes_by?: string | null
          reference_id?: string | null
          status?: string
          title?: string
          todo_type?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      identity_consolidations: {
        Row: {
          applied_at: string
          audit_method: string
          auth_archived_at: string | null
          canonical_user_id: string
          decision_key: string
          decision_note: string
          execution_phase: string
          id: string
          retired_user_id: string
          rolled_back_at: string | null
          snapshot: Json
          status: string
        }
        Insert: {
          applied_at?: string
          audit_method?: string
          auth_archived_at?: string | null
          canonical_user_id: string
          decision_key: string
          decision_note: string
          execution_phase?: string
          id?: string
          retired_user_id: string
          rolled_back_at?: string | null
          snapshot: Json
          status?: string
        }
        Update: {
          applied_at?: string
          audit_method?: string
          auth_archived_at?: string | null
          canonical_user_id?: string
          decision_key?: string
          decision_note?: string
          execution_phase?: string
          id?: string
          retired_user_id?: string
          rolled_back_at?: string | null
          snapshot?: Json
          status?: string
        }
        Relationships: []
      }
      informer_bank_balances: {
        Row: {
          account_id: string
          as_of_date: string | null
          balance: number
          currency: string | null
          iban: string | null
          id: string
          name: string | null
          raw: Json | null
          updated_at: string
        }
        Insert: {
          account_id: string
          as_of_date?: string | null
          balance?: number
          currency?: string | null
          iban?: string | null
          id?: string
          name?: string | null
          raw?: Json | null
          updated_at?: string
        }
        Update: {
          account_id?: string
          as_of_date?: string | null
          balance?: number
          currency?: string | null
          iban?: string | null
          id?: string
          name?: string | null
          raw?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      informer_debtor_map: {
        Row: {
          created_at: string
          informer_debtor_id: string
          matched_by: string
          member_id: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          informer_debtor_id: string
          matched_by?: string
          member_id: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          informer_debtor_id?: string
          matched_by?: string
          member_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "informer_debtor_map_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "members_data"
            referencedColumns: ["id"]
          },
        ]
      }
      informer_field_diffs: {
        Row: {
          created_at: string
          field: string
          id: string
          informer_value: string | null
          local_value: string | null
          member_id: number
          resolved_at: string | null
          resolved_by: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          field: string
          id?: string
          informer_value?: string | null
          local_value?: string | null
          member_id: number
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          field?: string
          id?: string
          informer_value?: string | null
          local_value?: string | null
          member_id?: number
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      informer_ledger_entries: {
        Row: {
          amount_excl: number | null
          amount_incl: number
          created_at: string
          currency: string | null
          deleted_at: string | null
          description: string | null
          doc_type: string
          due_date: string | null
          entry_date: string | null
          id: string
          informer_id: string
          invoice_number: string | null
          last_synced_at: string
          ledger_account: string | null
          open_amount: number
          paid_amount: number
          raw: Json | null
          relation_id: string | null
          relation_name: string | null
          relation_number: string | null
          status: string
          status_raw: string | null
          updated_at: string
          year: number
        }
        Insert: {
          amount_excl?: number | null
          amount_incl?: number
          created_at?: string
          currency?: string | null
          deleted_at?: string | null
          description?: string | null
          doc_type: string
          due_date?: string | null
          entry_date?: string | null
          id?: string
          informer_id: string
          invoice_number?: string | null
          last_synced_at?: string
          ledger_account?: string | null
          open_amount?: number
          paid_amount?: number
          raw?: Json | null
          relation_id?: string | null
          relation_name?: string | null
          relation_number?: string | null
          status?: string
          status_raw?: string | null
          updated_at?: string
          year: number
        }
        Update: {
          amount_excl?: number | null
          amount_incl?: number
          created_at?: string
          currency?: string | null
          deleted_at?: string | null
          description?: string | null
          doc_type?: string
          due_date?: string | null
          entry_date?: string | null
          id?: string
          informer_id?: string
          invoice_number?: string | null
          last_synced_at?: string
          ledger_account?: string | null
          open_amount?: number
          paid_amount?: number
          raw?: Json | null
          relation_id?: string | null
          relation_name?: string | null
          relation_number?: string | null
          status?: string
          status_raw?: string | null
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      informer_reconciliation_checks: {
        Row: {
          checked_at: string
          checked_by: string | null
          created_at: string
          id: string
          measured_expenses: number | null
          measured_revenue: number | null
          note: string | null
          reconciled: boolean
          reference_expenses: number | null
          reference_revenue: number | null
          updated_at: string
          year: number
        }
        Insert: {
          checked_at?: string
          checked_by?: string | null
          created_at?: string
          id?: string
          measured_expenses?: number | null
          measured_revenue?: number | null
          note?: string | null
          reconciled?: boolean
          reference_expenses?: number | null
          reference_revenue?: number | null
          updated_at?: string
          year: number
        }
        Update: {
          checked_at?: string
          checked_by?: string | null
          created_at?: string
          id?: string
          measured_expenses?: number | null
          measured_revenue?: number | null
          note?: string | null
          reconciled?: boolean
          reference_expenses?: number | null
          reference_revenue?: number | null
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      informer_sync_log: {
        Row: {
          action: string
          api_calls: Json | null
          details: Json | null
          error_message: string | null
          id: string
          items_processed: number
          run_at: string
          success: boolean
        }
        Insert: {
          action: string
          api_calls?: Json | null
          details?: Json | null
          error_message?: string | null
          id?: string
          items_processed?: number
          run_at?: string
          success: boolean
        }
        Update: {
          action?: string
          api_calls?: Json | null
          details?: Json | null
          error_message?: string | null
          id?: string
          items_processed?: number
          run_at?: string
          success?: boolean
        }
        Relationships: []
      }
      informer_sync_state: {
        Row: {
          id: number
          last_bank_sync_at: string | null
          last_creditor_sync_at: string | null
          last_debtor_sync_at: string | null
          last_payment_sync_at: string | null
          last_ponto_sync_at: string | null
          last_ponto_tx_sync_at: string | null
          updated_at: string
        }
        Insert: {
          id?: number
          last_bank_sync_at?: string | null
          last_creditor_sync_at?: string | null
          last_debtor_sync_at?: string | null
          last_payment_sync_at?: string | null
          last_ponto_sync_at?: string | null
          last_ponto_tx_sync_at?: string | null
          updated_at?: string
        }
        Update: {
          id?: number
          last_bank_sync_at?: string | null
          last_creditor_sync_at?: string | null
          last_debtor_sync_at?: string | null
          last_payment_sync_at?: string | null
          last_ponto_sync_at?: string | null
          last_ponto_tx_sync_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      internal_declaration_sync_attempts: {
        Row: {
          attempted_at: string
          declaration_id: string
          id: string
          sanitized_error: string | null
          status: string
        }
        Insert: {
          attempted_at?: string
          declaration_id: string
          id?: string
          sanitized_error?: string | null
          status: string
        }
        Update: {
          attempted_at?: string
          declaration_id?: string
          id?: string
          sanitized_error?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "internal_declaration_sync_attempts_declaration_id_fkey"
            columns: ["declaration_id"]
            isOneToOne: false
            referencedRelation: "internal_declarations"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_declarations: {
        Row: {
          account_holder: string | null
          amount: number
          appointment: string | null
          bank_account: string | null
          bank_transaction_id: string | null
          board_member_id: string | null
          board_member_name: string
          budget_line_item_id: string | null
          budget_reference: string | null
          created_at: string
          declaration_type: string
          dossier: string | null
          event_id: string | null
          expense_date: string | null
          id: string
          informer_doc_type: string | null
          informer_error: string | null
          informer_external_id: string | null
          informer_last_attempt_at: string | null
          informer_payment_status: string | null
          informer_status: string
          informer_synced_at: string | null
          km_rate: number
          km_return: number | null
          km_single: number | null
          max_allowance_note: string | null
          paid_at: string | null
          receipt_path: string | null
          receipt_paths: string[]
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string | null
          submitted_by: string | null
          trajectory: string | null
          updated_at: string
          year: number
        }
        Insert: {
          account_holder?: string | null
          amount?: number
          appointment?: string | null
          bank_account?: string | null
          bank_transaction_id?: string | null
          board_member_id?: string | null
          board_member_name: string
          budget_line_item_id?: string | null
          budget_reference?: string | null
          created_at?: string
          declaration_type?: string
          dossier?: string | null
          event_id?: string | null
          expense_date?: string | null
          id?: string
          informer_doc_type?: string | null
          informer_error?: string | null
          informer_external_id?: string | null
          informer_last_attempt_at?: string | null
          informer_payment_status?: string | null
          informer_status?: string
          informer_synced_at?: string | null
          km_rate?: number
          km_return?: number | null
          km_single?: number | null
          max_allowance_note?: string | null
          paid_at?: string | null
          receipt_path?: string | null
          receipt_paths?: string[]
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          trajectory?: string | null
          updated_at?: string
          year?: number
        }
        Update: {
          account_holder?: string | null
          amount?: number
          appointment?: string | null
          bank_account?: string | null
          bank_transaction_id?: string | null
          board_member_id?: string | null
          board_member_name?: string
          budget_line_item_id?: string | null
          budget_reference?: string | null
          created_at?: string
          declaration_type?: string
          dossier?: string | null
          event_id?: string | null
          expense_date?: string | null
          id?: string
          informer_doc_type?: string | null
          informer_error?: string | null
          informer_external_id?: string | null
          informer_last_attempt_at?: string | null
          informer_payment_status?: string | null
          informer_status?: string
          informer_synced_at?: string | null
          km_rate?: number
          km_return?: number | null
          km_single?: number | null
          max_allowance_note?: string | null
          paid_at?: string | null
          receipt_path?: string | null
          receipt_paths?: string[]
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          trajectory?: string | null
          updated_at?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "internal_declarations_bank_transaction_id_fkey"
            columns: ["bank_transaction_id"]
            isOneToOne: false
            referencedRelation: "ponto_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "internal_declarations_board_member_id_fkey"
            columns: ["board_member_id"]
            isOneToOne: false
            referencedRelation: "board_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "internal_declarations_budget_line_item_id_fkey"
            columns: ["budget_line_item_id"]
            isOneToOne: false
            referencedRelation: "budget_line_items"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_project_checkpoints: {
        Row: {
          created_at: string
          created_by: string | null
          due_date: string | null
          id: string
          owner_id: string | null
          position: number
          project_id: string
          remarks: string | null
          status: string
          title: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          id?: string
          owner_id?: string | null
          position?: number
          project_id: string
          remarks?: string | null
          status?: string
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          id?: string
          owner_id?: string | null
          position?: number
          project_id?: string
          remarks?: string | null
          status?: string
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "internal_project_checkpoints_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "internal_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_project_documents: {
        Row: {
          archived_at: string | null
          archived_by: string | null
          created_at: string
          doc_type: string
          document_date: string | null
          id: string
          mime_type: string
          object_path: string
          original_filename: string
          project_id: string
          sha256: string
          size_bytes: number
          title: string
          uploaded_by: string | null
        }
        Insert: {
          archived_at?: string | null
          archived_by?: string | null
          created_at?: string
          doc_type: string
          document_date?: string | null
          id?: string
          mime_type: string
          object_path: string
          original_filename: string
          project_id: string
          sha256: string
          size_bytes: number
          title: string
          uploaded_by?: string | null
        }
        Update: {
          archived_at?: string | null
          archived_by?: string | null
          created_at?: string
          doc_type?: string
          document_date?: string | null
          id?: string
          mime_type?: string
          object_path?: string
          original_filename?: string
          project_id?: string
          sha256?: string
          size_bytes?: number
          title?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "internal_project_documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "internal_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_project_events: {
        Row: {
          actor_id: string | null
          actor_kind: string
          created_at: string
          event_type: string
          id: string
          project_id: string | null
          summary: string
          task_id: string | null
        }
        Insert: {
          actor_id?: string | null
          actor_kind: string
          created_at?: string
          event_type: string
          id?: string
          project_id?: string | null
          summary: string
          task_id?: string | null
        }
        Update: {
          actor_id?: string | null
          actor_kind?: string
          created_at?: string
          event_type?: string
          id?: string
          project_id?: string | null
          summary?: string
          task_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "internal_project_events_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "internal_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_project_messages: {
        Row: {
          author_id: string | null
          author_kind: string
          body: string | null
          created_at: string
          id: string
          kind: string
          last_action: string | null
          next_step: string | null
          project_id: string
          source_date: string | null
          source_mailbox: string | null
          source_ref: string | null
          source_subject: string | null
        }
        Insert: {
          author_id?: string | null
          author_kind?: string
          body?: string | null
          created_at?: string
          id?: string
          kind: string
          last_action?: string | null
          next_step?: string | null
          project_id: string
          source_date?: string | null
          source_mailbox?: string | null
          source_ref?: string | null
          source_subject?: string | null
        }
        Update: {
          author_id?: string | null
          author_kind?: string
          body?: string | null
          created_at?: string
          id?: string
          kind?: string
          last_action?: string | null
          next_step?: string | null
          project_id?: string
          source_date?: string | null
          source_mailbox?: string | null
          source_ref?: string | null
          source_subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "internal_project_messages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "internal_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_project_participants: {
        Row: {
          added_at: string
          added_by: string | null
          project_id: string
          user_id: string
        }
        Insert: {
          added_at?: string
          added_by?: string | null
          project_id: string
          user_id: string
        }
        Update: {
          added_at?: string
          added_by?: string | null
          project_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "internal_project_participants_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "internal_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_projects: {
        Row: {
          archived_at: string | null
          budget_estimate: number | null
          budget_received: number | null
          budget_reserved: number | null
          created_at: string
          created_by: string | null
          created_origin: string | null
          description: string | null
          due_date: string | null
          id: string
          import_ref: string | null
          owner_id: string | null
          planning: string | null
          planning_date: string | null
          project_plan: string | null
          remarks: string | null
          status: string
          status_date: string | null
          teams_url: string | null
          title: string
          updated_at: string
        }
        Insert: {
          archived_at?: string | null
          budget_estimate?: number | null
          budget_received?: number | null
          budget_reserved?: number | null
          created_at?: string
          created_by?: string | null
          created_origin?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          import_ref?: string | null
          owner_id?: string | null
          planning?: string | null
          planning_date?: string | null
          project_plan?: string | null
          remarks?: string | null
          status?: string
          status_date?: string | null
          teams_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          budget_estimate?: number | null
          budget_received?: number | null
          budget_reserved?: number | null
          created_at?: string
          created_by?: string | null
          created_origin?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          import_ref?: string | null
          owner_id?: string | null
          planning?: string | null
          planning_date?: string | null
          project_plan?: string | null
          remarks?: string | null
          status?: string
          status_date?: string | null
          teams_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      internal_tasks: {
        Row: {
          assignee_id: string | null
          board_minutes_private: boolean
          completed_at: string | null
          completed_by: string | null
          created_at: string
          created_by: string
          created_origin: string | null
          deadline: string | null
          description: string | null
          id: string
          import_ref: string | null
          local_only_completed_at: string | null
          local_only_completed_by: string | null
          priority: string
          project_id: string | null
          source_ref: string | null
          source_system: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          assignee_id?: string | null
          board_minutes_private?: boolean
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string
          created_origin?: string | null
          deadline?: string | null
          description?: string | null
          id?: string
          import_ref?: string | null
          local_only_completed_at?: string | null
          local_only_completed_by?: string | null
          priority?: string
          project_id?: string | null
          source_ref?: string | null
          source_system?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          board_minutes_private?: boolean
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string
          created_origin?: string | null
          deadline?: string | null
          description?: string | null
          id?: string
          import_ref?: string | null
          local_only_completed_at?: string | null
          local_only_completed_by?: string | null
          priority?: string
          project_id?: string | null
          source_ref?: string | null
          source_system?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "internal_tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "internal_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_conversions: {
        Row: {
          created_at: string
          created_by: string
          factuur_adres: string | null
          factuur_bedrijfsnaam: string | null
          factuur_email: string | null
          factuur_kvk: string | null
          factuur_plaats: string | null
          factuur_postcode: string | null
          id: string
          lead_id: number
          lid_sinds: number | null
          lidnummer: number
        }
        Insert: {
          created_at?: string
          created_by: string
          factuur_adres?: string | null
          factuur_bedrijfsnaam?: string | null
          factuur_email?: string | null
          factuur_kvk?: string | null
          factuur_plaats?: string | null
          factuur_postcode?: string | null
          id?: string
          lead_id: number
          lid_sinds?: number | null
          lidnummer: number
        }
        Update: {
          created_at?: string
          created_by?: string
          factuur_adres?: string | null
          factuur_bedrijfsnaam?: string | null
          factuur_email?: string | null
          factuur_kvk?: string | null
          factuur_plaats?: string | null
          factuur_postcode?: string | null
          id?: string
          lead_id?: number
          lid_sinds?: number | null
          lidnummer?: number
        }
        Relationships: []
      }
      ledger_entry_overrides: {
        Row: {
          created_at: string
          created_by: string | null
          doc_type: string
          dossier: string | null
          excluded: boolean
          id: string
          informer_id: string
          line_item_id: string | null
          note: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          doc_type: string
          dossier?: string | null
          excluded?: boolean
          id?: string
          informer_id: string
          line_item_id?: string | null
          note?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          doc_type?: string
          dossier?: string | null
          excluded?: boolean
          id?: string
          informer_id?: string
          line_item_id?: string | null
          note?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ledger_entry_overrides_line_item_id_fkey"
            columns: ["line_item_id"]
            isOneToOne: false
            referencedRelation: "budget_line_items"
            referencedColumns: ["id"]
          },
        ]
      }
      ledger_payment_links: {
        Row: {
          confidence: number | null
          created_at: string
          created_by: string | null
          doc_type: string
          id: string
          informer_id: string
          matched_by: string
          ponto_transaction_id: string
          updated_at: string
        }
        Insert: {
          confidence?: number | null
          created_at?: string
          created_by?: string | null
          doc_type: string
          id?: string
          informer_id: string
          matched_by?: string
          ponto_transaction_id: string
          updated_at?: string
        }
        Update: {
          confidence?: number | null
          created_at?: string
          created_by?: string | null
          doc_type?: string
          id?: string
          informer_id?: string
          matched_by?: string
          ponto_transaction_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ledger_payment_links_ponto_transaction_id_fkey"
            columns: ["ponto_transaction_id"]
            isOneToOne: true
            referencedRelation: "ponto_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      location_duplicate_dismissals: {
        Row: {
          door: string | null
          groep_sleutel: string
          id: string
          op: string
          reden: string | null
        }
        Insert: {
          door?: string | null
          groep_sleutel: string
          id?: string
          op?: string
          reden?: string | null
        }
        Update: {
          door?: string | null
          groep_sleutel?: string
          id?: string
          op?: string
          reden?: string | null
        }
        Relationships: []
      }
      login_alias_attempts: {
        Row: {
          at: string
          key: string
        }
        Insert: {
          at?: string
          key: string
        }
        Update: {
          at?: string
          key?: string
        }
        Relationships: []
      }
      login_alias_designations: {
        Row: {
          alias_email: string
          created_at: string
          person_email: string
          person_label: string
        }
        Insert: {
          alias_email: string
          created_at?: string
          person_email: string
          person_label: string
        }
        Update: {
          alias_email?: string
          created_at?: string
          person_email?: string
          person_label?: string
        }
        Relationships: []
      }
      login_alias_events: {
        Row: {
          actor: string | null
          alias_id: string | null
          at: string
          detail: Json
          event: string
          id: number
          user_id: string | null
        }
        Insert: {
          actor?: string | null
          alias_id?: string | null
          at?: string
          detail?: Json
          event: string
          id?: number
          user_id?: string | null
        }
        Update: {
          actor?: string | null
          alias_id?: string | null
          at?: string
          detail?: Json
          event?: string
          id?: number
          user_id?: string | null
        }
        Relationships: []
      }
      login_alias_settings: {
        Row: {
          enabled: boolean
          id: boolean
          updated_at: string
        }
        Insert: {
          enabled?: boolean
          id?: boolean
          updated_at?: string
        }
        Update: {
          enabled?: boolean
          id?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      login_email_aliases: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          code_attempts: number
          code_expires_at: string | null
          code_hash: string | null
          created_at: string
          created_by: string | null
          decision_note: string | null
          email: string
          id: string
          kind: string
          revoked_at: string | null
          revoked_by: string | null
          status: string
          updated_at: string
          user_id: string
          verification_method: string | null
          verified_at: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          code_attempts?: number
          code_expires_at?: string | null
          code_hash?: string | null
          created_at?: string
          created_by?: string | null
          decision_note?: string | null
          email: string
          id?: string
          kind: string
          revoked_at?: string | null
          revoked_by?: string | null
          status?: string
          updated_at?: string
          user_id: string
          verification_method?: string | null
          verified_at?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          code_attempts?: number
          code_expires_at?: string | null
          code_hash?: string | null
          created_at?: string
          created_by?: string | null
          decision_note?: string | null
          email?: string
          id?: string
          kind?: string
          revoked_at?: string | null
          revoked_by?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          verification_method?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      member_affiliations: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          member_id: number
          notitie: string | null
          related_member_id: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          member_id: number
          notitie?: string | null
          related_member_id: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          member_id?: number
          notitie?: string | null
          related_member_id?: number
        }
        Relationships: []
      }
      member_allowed_emails: {
        Row: {
          email: string
          id: string
          member_id: number
        }
        Insert: {
          email: string
          id?: string
          member_id: number
        }
        Update: {
          email?: string
          id?: string
          member_id?: number
        }
        Relationships: []
      }
      member_announcement_attachments: {
        Row: {
          announcement_id: string
          created_at: string
          file_name: string | null
          id: string
          mime_type: string
          sha256: string
          size_bytes: number
          storage_path: string
        }
        Insert: {
          announcement_id: string
          created_at?: string
          file_name?: string | null
          id?: string
          mime_type: string
          sha256: string
          size_bytes: number
          storage_path: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          file_name?: string | null
          id?: string
          mime_type?: string
          sha256?: string
          size_bytes?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_announcement_attachments_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: true
            referencedRelation: "member_announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      member_announcements: {
        Row: {
          body: string
          created_at: string
          created_by: string
          id: string
          link_url: string | null
          published: boolean
          published_at: string | null
          title: string
          updated_at: string
        }
        Insert: {
          body: string
          created_at?: string
          created_by: string
          id?: string
          link_url?: string | null
          published?: boolean
          published_at?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string
          id?: string
          link_url?: string | null
          published?: boolean
          published_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      member_benefits: {
        Row: {
          active: boolean
          category: string
          contact_email: string | null
          created_at: string
          created_by: string
          description: string | null
          detail_content: string | null
          discount_info: string | null
          featured: boolean
          id: string
          image_path: string | null
          original_price: number | null
          price: number | null
          provider_name: string | null
          provider_url: string | null
          sort_order: number
          supplier_org_id: string | null
          title: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          category?: string
          contact_email?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          detail_content?: string | null
          discount_info?: string | null
          featured?: boolean
          id?: string
          image_path?: string | null
          original_price?: number | null
          price?: number | null
          provider_name?: string | null
          provider_url?: string | null
          sort_order?: number
          supplier_org_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string
          contact_email?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          detail_content?: string | null
          discount_info?: string | null
          featured?: boolean
          id?: string
          image_path?: string | null
          original_price?: number | null
          price?: number | null
          provider_name?: string | null
          provider_url?: string | null
          sort_order?: number
          supplier_org_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_benefits_supplier_org_id_fkey"
            columns: ["supplier_org_id"]
            isOneToOne: false
            referencedRelation: "external_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      member_contributions: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          external_invoice_id: string | null
          id: string
          invoice_date: string | null
          invoice_file_path: string | null
          invoice_number: string | null
          member_id: number
          notes: string | null
          paid: boolean
          paid_date: string | null
          updated_at: string
          year: number
        }
        Insert: {
          amount?: number
          created_at?: string
          created_by?: string | null
          external_invoice_id?: string | null
          id?: string
          invoice_date?: string | null
          invoice_file_path?: string | null
          invoice_number?: string | null
          member_id: number
          notes?: string | null
          paid?: boolean
          paid_date?: string | null
          updated_at?: string
          year: number
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          external_invoice_id?: string | null
          id?: string
          invoice_date?: string | null
          invoice_file_path?: string | null
          invoice_number?: string | null
          member_id?: number
          notes?: string | null
          paid?: boolean
          paid_date?: string | null
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      member_data_consents: {
        Row: {
          granted_at: string
          granted_by: string
          id: string
          member_id: number
          org_id: string
          revoked_at: string | null
        }
        Insert: {
          granted_at?: string
          granted_by: string
          id?: string
          member_id: number
          org_id: string
          revoked_at?: string | null
        }
        Update: {
          granted_at?: string
          granted_by?: string
          id?: string
          member_id?: number
          org_id?: string
          revoked_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "member_data_consents_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "external_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      member_edit_requests: {
        Row: {
          created_at: string
          data: Json
          id: string
          member_id: number
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["edit_request_status"]
          submitted_by: string
        }
        Insert: {
          created_at?: string
          data?: Json
          id?: string
          member_id: number
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["edit_request_status"]
          submitted_by: string
        }
        Update: {
          created_at?: string
          data?: Json
          id?: string
          member_id?: number
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["edit_request_status"]
          submitted_by?: string
        }
        Relationships: []
      }
      member_edits: {
        Row: {
          data: Json
          id: string
          member_id: number
          updated_at: string
          updated_by: string
        }
        Insert: {
          data?: Json
          id?: string
          member_id: number
          updated_at?: string
          updated_by: string
        }
        Update: {
          data?: Json
          id?: string
          member_id?: number
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      member_location_register_status: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          location_key: string
          member_id: number
          note: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          location_key: string
          member_id: number
          note?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          location_key?: string
          member_id?: number
          note?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      member_login_link_requests: {
        Row: {
          email: string
          requested_at: string
          updated_at: string
        }
        Insert: {
          email: string
          requested_at?: string
          updated_at?: string
        }
        Update: {
          email?: string
          requested_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      member_mailing_preferences: {
        Row: {
          created_at: string
          email: string
          id: string
          member_id: number
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          member_id: number
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          member_id?: number
        }
        Relationships: []
      }
      member_notes: {
        Row: {
          created_at: string
          created_by: string
          id: string
          member_id: number
          note: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          member_id: number
          note: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          member_id?: number
          note?: string
        }
        Relationships: []
      }
      member_profiles: {
        Row: {
          created_at: string
          id: string
          member_id: number
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          member_id: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          member_id?: number
          user_id?: string
        }
        Relationships: []
      }
      member_reconfirmation_requests: {
        Row: {
          activated_at: string | null
          campaign: string
          confirmed_at: string | null
          created_at: string
          created_by: string
          deadline: string
          id: string
          invoice_number: string
          member_id: number
          provider_id: string | null
          provider_status: number | null
          recipient_email: string | null
          recipient_name: string | null
          revoked_at: string | null
          send_claim: string | null
          send_error: string | null
          send_started_at: string | null
          send_status: string
          sent_at: string | null
          token_hash: string
        }
        Insert: {
          activated_at?: string | null
          campaign: string
          confirmed_at?: string | null
          created_at?: string
          created_by: string
          deadline: string
          id?: string
          invoice_number: string
          member_id: number
          provider_id?: string | null
          provider_status?: number | null
          recipient_email?: string | null
          recipient_name?: string | null
          revoked_at?: string | null
          send_claim?: string | null
          send_error?: string | null
          send_started_at?: string | null
          send_status?: string
          sent_at?: string | null
          token_hash: string
        }
        Update: {
          activated_at?: string | null
          campaign?: string
          confirmed_at?: string | null
          created_at?: string
          created_by?: string
          deadline?: string
          id?: string
          invoice_number?: string
          member_id?: number
          provider_id?: string | null
          provider_status?: number | null
          recipient_email?: string | null
          recipient_name?: string | null
          revoked_at?: string | null
          send_claim?: string | null
          send_error?: string | null
          send_started_at?: string | null
          send_status?: string
          sent_at?: string | null
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_reconfirmation_requests_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members_data"
            referencedColumns: ["id"]
          },
        ]
      }
      member_shop_aliases: {
        Row: {
          alias: string
          created_at: string
          created_by: string | null
          id: string
          member_id: number
          note: string | null
          plaats: string
        }
        Insert: {
          alias: string
          created_at?: string
          created_by?: string | null
          id?: string
          member_id: number
          note?: string | null
          plaats: string
        }
        Update: {
          alias?: string
          created_at?: string
          created_by?: string | null
          id?: string
          member_id?: number
          note?: string | null
          plaats?: string
        }
        Relationships: []
      }
      member_whatsapp_status: {
        Row: {
          created_at: string
          in_community: boolean
          last_checked_at: string
          matched_name: string | null
          matched_phone: string | null
          member_id: number
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          created_at?: string
          in_community?: boolean
          last_checked_at?: string
          matched_name?: string | null
          matched_phone?: string | null
          member_id: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          in_community?: boolean
          last_checked_at?: string
          matched_name?: string | null
          matched_phone?: string | null
          member_id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      members_data: {
        Row: {
          data: Json
          id: number
          member_type: string
        }
        Insert: {
          data?: Json
          id: number
          member_type?: string
        }
        Update: {
          data?: Json
          id?: number
          member_type?: string
        }
        Relationships: []
      }
      membership_requests: {
        Row: {
          city: string
          coffeeshop_name: string
          created_at: string
          email: string
          full_name: string
          id: string
          match_status: string | null
          matched_member_id: number | null
          message: string | null
          phone: string | null
          request_type: string
          requester_user_id: string | null
          status: string
        }
        Insert: {
          city: string
          coffeeshop_name: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          match_status?: string | null
          matched_member_id?: number | null
          message?: string | null
          phone?: string | null
          request_type?: string
          requester_user_id?: string | null
          status?: string
        }
        Update: {
          city?: string
          coffeeshop_name?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          match_status?: string | null
          matched_member_id?: number | null
          message?: string | null
          phone?: string | null
          request_type?: string
          requester_user_id?: string | null
          status?: string
        }
        Relationships: []
      }
      mfa_email_codes: {
        Row: {
          code: string
          created_at: string
          expires_at: string
          id: string
          used: boolean
          user_id: string
        }
        Insert: {
          code: string
          created_at?: string
          expires_at: string
          id?: string
          used?: boolean
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          expires_at?: string
          id?: string
          used?: boolean
          user_id?: string
        }
        Relationships: []
      }
      ms_agenda_import_links: {
        Row: {
          agenda_event_id: string
          calendar_id: string
          cancelled_by_import: boolean
          created_at: string
          event_id: string
          event_kind: string | null
          ical_uid: string | null
          last_modified: string | null
          last_seen_at: string | null
          mailbox: string
          original_start: string | null
          remote_state: string
          series_master_id: string | null
          teams_url: string | null
          updated_at: string
        }
        Insert: {
          agenda_event_id: string
          calendar_id: string
          cancelled_by_import?: boolean
          created_at?: string
          event_id: string
          event_kind?: string | null
          ical_uid?: string | null
          last_modified?: string | null
          last_seen_at?: string | null
          mailbox: string
          original_start?: string | null
          remote_state?: string
          series_master_id?: string | null
          teams_url?: string | null
          updated_at?: string
        }
        Update: {
          agenda_event_id?: string
          calendar_id?: string
          cancelled_by_import?: boolean
          created_at?: string
          event_id?: string
          event_kind?: string | null
          ical_uid?: string | null
          last_modified?: string | null
          last_seen_at?: string | null
          mailbox?: string
          original_start?: string | null
          remote_state?: string
          series_master_id?: string | null
          teams_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ms_agenda_import_links_agenda_event_id_fkey"
            columns: ["agenda_event_id"]
            isOneToOne: true
            referencedRelation: "agenda_events"
            referencedColumns: ["id"]
          },
        ]
      }
      ms_import_conflicts: {
        Row: {
          created_at: string
          external_key: string
          id: string
          local_id: string | null
          reason: string
          resolved_at: string | null
          source: string
        }
        Insert: {
          created_at?: string
          external_key: string
          id?: string
          local_id?: string | null
          reason: string
          resolved_at?: string | null
          source: string
        }
        Update: {
          created_at?: string
          external_key?: string
          id?: string
          local_id?: string | null
          reason?: string
          resolved_at?: string | null
          source?: string
        }
        Relationships: []
      }
      ms_import_runs: {
        Row: {
          actor: string | null
          error: string | null
          finished_at: string | null
          id: string
          ok: boolean | null
          started_at: string
          summary: Json | null
          trigger: string
        }
        Insert: {
          actor?: string | null
          error?: string | null
          finished_at?: string | null
          id?: string
          ok?: boolean | null
          started_at?: string
          summary?: Json | null
          trigger: string
        }
        Update: {
          actor?: string | null
          error?: string | null
          finished_at?: string | null
          id?: string
          ok?: boolean | null
          started_at?: string
          summary?: Json | null
          trigger?: string
        }
        Relationships: []
      }
      ms_import_settings: {
        Row: {
          agenda_calendar_id: string | null
          agenda_calendar_name: string | null
          agenda_confirmed_at: string | null
          agenda_confirmed_by: string | null
          agenda_mailbox: string
          agenda_user_id: string | null
          enabled: boolean
          id: boolean
          planner_general_bucket_id: string | null
          planner_general_bucket_name: string | null
          planner_mode: string
          release_gate: boolean
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          agenda_calendar_id?: string | null
          agenda_calendar_name?: string | null
          agenda_confirmed_at?: string | null
          agenda_confirmed_by?: string | null
          agenda_mailbox?: string
          agenda_user_id?: string | null
          enabled?: boolean
          id?: boolean
          planner_general_bucket_id?: string | null
          planner_general_bucket_name?: string | null
          planner_mode?: string
          release_gate?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          agenda_calendar_id?: string | null
          agenda_calendar_name?: string | null
          agenda_confirmed_at?: string | null
          agenda_confirmed_by?: string | null
          agenda_mailbox?: string
          agenda_user_id?: string | null
          enabled?: boolean
          id?: boolean
          planner_general_bucket_id?: string | null
          planner_general_bucket_name?: string | null
          planner_mode?: string
          release_gate?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      ms_planner_import_links: {
        Row: {
          bucket_id: string
          created_at: string
          last_seen_at: string | null
          plan_id: string
          planner_task_id: string
          project_id: string
          remote_hash: string | null
          source_state: string
          task_id: string
          updated_at: string
          warning: string | null
        }
        Insert: {
          bucket_id: string
          created_at?: string
          last_seen_at?: string | null
          plan_id: string
          planner_task_id: string
          project_id: string
          remote_hash?: string | null
          source_state?: string
          task_id: string
          updated_at?: string
          warning?: string | null
        }
        Update: {
          bucket_id?: string
          created_at?: string
          last_seen_at?: string | null
          plan_id?: string
          planner_task_id?: string
          project_id?: string
          remote_hash?: string | null
          source_state?: string
          task_id?: string
          updated_at?: string
          warning?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ms_planner_import_links_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: true
            referencedRelation: "internal_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      ms_planner_unprocessed: {
        Row: {
          assignee_count: number
          bucket_id: string
          created_at: string
          due: string | null
          last_seen_at: string | null
          percent: number
          plan_id: string
          planner_task_id: string
          source_state: string
          title: string
        }
        Insert: {
          assignee_count?: number
          bucket_id: string
          created_at?: string
          due?: string | null
          last_seen_at?: string | null
          percent?: number
          plan_id: string
          planner_task_id: string
          source_state?: string
          title: string
        }
        Update: {
          assignee_count?: number
          bucket_id?: string
          created_at?: string
          due?: string | null
          last_seen_at?: string | null
          percent?: number
          plan_id?: string
          planner_task_id?: string
          source_state?: string
          title?: string
        }
        Relationships: []
      }
      news_articles: {
        Row: {
          cover_image_url: string | null
          created_at: string
          excerpt: string
          id: string
          is_published: boolean
          members_only_content: string | null
          public_content: string
          published_at: string
          slug: string
          source_url: string | null
          title: string
          updated_at: string
        }
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          is_published?: boolean
          members_only_content?: string | null
          public_content?: string
          published_at?: string
          slug: string
          source_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          is_published?: boolean
          members_only_content?: string | null
          public_content?: string
          published_at?: string
          slug?: string
          source_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      outlook_deadline_outbox: {
        Row: {
          account_id: string | null
          applied: Json | null
          calendar_id: string | null
          claimed_revision: number | null
          etag: string | null
          event_id: string | null
          history: Json
          last_error: string | null
          lock_token: string | null
          lock_until: string | null
          revision: number
          state: string
          task_id: string
          transaction_id: string
          updated_at: string
        }
        Insert: {
          account_id?: string | null
          applied?: Json | null
          calendar_id?: string | null
          claimed_revision?: number | null
          etag?: string | null
          event_id?: string | null
          history?: Json
          last_error?: string | null
          lock_token?: string | null
          lock_until?: string | null
          revision?: number
          state?: string
          task_id: string
          transaction_id?: string
          updated_at?: string
        }
        Update: {
          account_id?: string | null
          applied?: Json | null
          calendar_id?: string | null
          claimed_revision?: number | null
          etag?: string | null
          event_id?: string | null
          history?: Json
          last_error?: string | null
          lock_token?: string | null
          lock_until?: string | null
          revision?: number
          state?: string
          task_id?: string
          transaction_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "outlook_deadline_outbox_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: true
            referencedRelation: "internal_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      outlook_deadline_settings: {
        Row: {
          enabled: boolean
          id: boolean
          scheduler_armed: boolean
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          enabled?: boolean
          id?: boolean
          scheduler_armed?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          enabled?: boolean
          id?: boolean
          scheduler_armed?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      outlook_sync_log: {
        Row: {
          details: Json | null
          finished_at: string | null
          id: string
          started_at: string
          status: string
          trigger: string | null
        }
        Insert: {
          details?: Json | null
          finished_at?: string | null
          id?: string
          started_at?: string
          status: string
          trigger?: string | null
        }
        Update: {
          details?: Json | null
          finished_at?: string | null
          id?: string
          started_at?: string
          status?: string
          trigger?: string | null
        }
        Relationships: []
      }
      pages: {
        Row: {
          content_markdown: string
          created_at: string
          hero_image_url: string | null
          id: string
          is_published: boolean
          meta_description: string | null
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          content_markdown?: string
          created_at?: string
          hero_image_url?: string | null
          id?: string
          is_published?: boolean
          meta_description?: string | null
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          content_markdown?: string
          created_at?: string
          hero_image_url?: string | null
          id?: string
          is_published?: boolean
          meta_description?: string | null
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      passkey_credentials: {
        Row: {
          counter: number
          created_at: string
          credential_id: string
          device_name: string | null
          id: string
          public_key: string
          transports: string[] | null
          user_id: string
        }
        Insert: {
          counter?: number
          created_at?: string
          credential_id: string
          device_name?: string | null
          id?: string
          public_key: string
          transports?: string[] | null
          user_id: string
        }
        Update: {
          counter?: number
          created_at?: string
          credential_id?: string
          device_name?: string | null
          id?: string
          public_key?: string
          transports?: string[] | null
          user_id?: string
        }
        Relationships: []
      }
      planner_project_links: {
        Row: {
          bucket_id: string | null
          bucket_name: string | null
          group_id: string
          last_error: string | null
          last_outcome: string | null
          last_success_at: string | null
          last_sync_at: string | null
          linked_at: string
          linked_by: string
          lock_token: string | null
          lock_until: string | null
          plan_id: string
          plan_title: string | null
          project_id: string
        }
        Insert: {
          bucket_id?: string | null
          bucket_name?: string | null
          group_id: string
          last_error?: string | null
          last_outcome?: string | null
          last_success_at?: string | null
          last_sync_at?: string | null
          linked_at?: string
          linked_by?: string
          lock_token?: string | null
          lock_until?: string | null
          plan_id: string
          plan_title?: string | null
          project_id: string
        }
        Update: {
          bucket_id?: string | null
          bucket_name?: string | null
          group_id?: string
          last_error?: string | null
          last_outcome?: string | null
          last_success_at?: string | null
          last_sync_at?: string | null
          linked_at?: string
          linked_by?: string
          lock_token?: string | null
          lock_until?: string | null
          plan_id?: string
          plan_title?: string | null
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "planner_project_links_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "internal_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      planner_sync_log: {
        Row: {
          actor: string
          conflicts: number
          created_remote: number
          error: string | null
          finished_at: string | null
          id: string
          ok: boolean | null
          outcome: string | null
          project_id: string | null
          started_at: string
          updated_local: number
          updated_remote: number
          warnings: number
        }
        Insert: {
          actor?: string
          conflicts?: number
          created_remote?: number
          error?: string | null
          finished_at?: string | null
          id?: string
          ok?: boolean | null
          outcome?: string | null
          project_id?: string | null
          started_at?: string
          updated_local?: number
          updated_remote?: number
          warnings?: number
        }
        Update: {
          actor?: string
          conflicts?: number
          created_remote?: number
          error?: string | null
          finished_at?: string | null
          id?: string
          ok?: boolean | null
          outcome?: string | null
          project_id?: string | null
          started_at?: string
          updated_local?: number
          updated_remote?: number
          warnings?: number
        }
        Relationships: [
          {
            foreignKeyName: "planner_sync_log_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "internal_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      planner_task_links: {
        Row: {
          attempt_started_at: string | null
          attempt_token: string | null
          details_etag: string | null
          last_error: string | null
          last_local_hash: string | null
          last_remote_hash: string | null
          last_synced_at: string | null
          local_dirty_at: string | null
          plan_id: string
          planner_task_id: string | null
          seen_local_hash: string | null
          seen_remote_hash: string | null
          state: string
          task_etag: string | null
          task_id: string
          updated_at: string
        }
        Insert: {
          attempt_started_at?: string | null
          attempt_token?: string | null
          details_etag?: string | null
          last_error?: string | null
          last_local_hash?: string | null
          last_remote_hash?: string | null
          last_synced_at?: string | null
          local_dirty_at?: string | null
          plan_id: string
          planner_task_id?: string | null
          seen_local_hash?: string | null
          seen_remote_hash?: string | null
          state?: string
          task_etag?: string | null
          task_id: string
          updated_at?: string
        }
        Update: {
          attempt_started_at?: string | null
          attempt_token?: string | null
          details_etag?: string | null
          last_error?: string | null
          last_local_hash?: string | null
          last_remote_hash?: string | null
          last_synced_at?: string | null
          local_dirty_at?: string | null
          plan_id?: string
          planner_task_id?: string | null
          seen_local_hash?: string | null
          seen_remote_hash?: string | null
          state?: string
          task_etag?: string | null
          task_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "planner_task_links_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: true
            referencedRelation: "internal_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      planner_user_map: {
        Row: {
          confirmed_at: string
          confirmed_by: string
          entra_display: string | null
          entra_id: string
          user_id: string
        }
        Insert: {
          confirmed_at?: string
          confirmed_by?: string
          entra_display?: string | null
          entra_id: string
          user_id: string
        }
        Update: {
          confirmed_at?: string
          confirmed_by?: string
          entra_display?: string | null
          entra_id?: string
          user_id?: string
        }
        Relationships: []
      }
      ponto_bank_balances: {
        Row: {
          account_id: string
          as_of_date: string | null
          available_balance: number
          currency: string | null
          current_balance: number
          iban: string | null
          id: string
          name: string | null
          raw: Json | null
          updated_at: string
        }
        Insert: {
          account_id: string
          as_of_date?: string | null
          available_balance?: number
          currency?: string | null
          current_balance?: number
          iban?: string | null
          id?: string
          name?: string | null
          raw?: Json | null
          updated_at?: string
        }
        Update: {
          account_id?: string
          as_of_date?: string | null
          available_balance?: number
          currency?: string | null
          current_balance?: number
          iban?: string | null
          id?: string
          name?: string | null
          raw?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      ponto_matching_rules: {
        Row: {
          budget_line_item_id: string | null
          created_at: string
          created_by: string | null
          dossier: string | null
          id: string
          match_field: string
          pattern: string
          priority: number
          updated_at: string
        }
        Insert: {
          budget_line_item_id?: string | null
          created_at?: string
          created_by?: string | null
          dossier?: string | null
          id?: string
          match_field?: string
          pattern: string
          priority?: number
          updated_at?: string
        }
        Update: {
          budget_line_item_id?: string | null
          created_at?: string
          created_by?: string | null
          dossier?: string | null
          id?: string
          match_field?: string
          pattern?: string
          priority?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ponto_matching_rules_budget_line_item_id_fkey"
            columns: ["budget_line_item_id"]
            isOneToOne: false
            referencedRelation: "budget_line_items"
            referencedColumns: ["id"]
          },
        ]
      }
      ponto_transactions: {
        Row: {
          account_id: string
          amount: number
          budget_line_item_id: string | null
          category: string | null
          counterparty_iban: string | null
          counterparty_name: string | null
          created_at: string
          currency: string | null
          description: string | null
          dossier: string | null
          executed_at: string | null
          id: string
          match_strategy: string | null
          matched_manually: boolean
          matched_rule_id: string | null
          raw: Json | null
          remittance_info: string | null
          transaction_id: string
          updated_at: string
          value_date: string | null
        }
        Insert: {
          account_id: string
          amount: number
          budget_line_item_id?: string | null
          category?: string | null
          counterparty_iban?: string | null
          counterparty_name?: string | null
          created_at?: string
          currency?: string | null
          description?: string | null
          dossier?: string | null
          executed_at?: string | null
          id?: string
          match_strategy?: string | null
          matched_manually?: boolean
          matched_rule_id?: string | null
          raw?: Json | null
          remittance_info?: string | null
          transaction_id: string
          updated_at?: string
          value_date?: string | null
        }
        Update: {
          account_id?: string
          amount?: number
          budget_line_item_id?: string | null
          category?: string | null
          counterparty_iban?: string | null
          counterparty_name?: string | null
          created_at?: string
          currency?: string | null
          description?: string | null
          dossier?: string | null
          executed_at?: string | null
          id?: string
          match_strategy?: string | null
          matched_manually?: boolean
          matched_rule_id?: string | null
          raw?: Json | null
          remittance_info?: string | null
          transaction_id?: string
          updated_at?: string
          value_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ponto_transactions_budget_line_item_id_fkey"
            columns: ["budget_line_item_id"]
            isOneToOne: false
            referencedRelation: "budget_line_items"
            referencedColumns: ["id"]
          },
        ]
      }
      project_mail_codes: {
        Row: {
          active: boolean
          created_at: string
          project_id: string
          reference_code: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          active?: boolean
          created_at?: string
          project_id: string
          reference_code: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          project_id?: string
          reference_code?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_mail_codes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "internal_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projectmail_checkpoint: {
        Row: {
          delta_link: string | null
          id: boolean
          updated_at: string
        }
        Insert: {
          delta_link?: string | null
          id?: boolean
          updated_at?: string
        }
        Update: {
          delta_link?: string | null
          id?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      projectmail_messages: {
        Row: {
          attempts: number
          created_at: string
          error: string | null
          id: string
          internet_message_id: string | null
          mailbox: string
          next_steps: string | null
          processed_at: string | null
          project_id: string
          received_at: string
          reference_code: string
          source_message_id: string
          status: string
          subject: string
          summary: string | null
          web_link: string | null
        }
        Insert: {
          attempts?: number
          created_at?: string
          error?: string | null
          id?: string
          internet_message_id?: string | null
          mailbox: string
          next_steps?: string | null
          processed_at?: string | null
          project_id: string
          received_at: string
          reference_code: string
          source_message_id: string
          status?: string
          subject: string
          summary?: string | null
          web_link?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          error?: string | null
          id?: string
          internet_message_id?: string | null
          mailbox?: string
          next_steps?: string | null
          processed_at?: string | null
          project_id?: string
          received_at?: string
          reference_code?: string
          source_message_id?: string
          status?: string
          subject?: string
          summary?: string | null
          web_link?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projectmail_messages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "internal_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projectmail_reviews: {
        Row: {
          created_at: string
          detail: Json
          id: string
          mailbox: string
          project_id: string | null
          reason: string
          received_at: string | null
          resolved_at: string | null
          resolved_by: string | null
          review_key: string
          source_message_id: string
          subject: string | null
          web_link: string | null
        }
        Insert: {
          created_at?: string
          detail?: Json
          id?: string
          mailbox: string
          project_id?: string | null
          reason: string
          received_at?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          review_key: string
          source_message_id: string
          subject?: string | null
          web_link?: string | null
        }
        Update: {
          created_at?: string
          detail?: Json
          id?: string
          mailbox?: string
          project_id?: string | null
          reason?: string
          received_at?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          review_key?: string
          source_message_id?: string
          subject?: string | null
          web_link?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projectmail_reviews_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "internal_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projectmail_runs: {
        Row: {
          counts: Json
          error: string | null
          finished_at: string | null
          id: string
          ok: boolean | null
          started_at: string
          trigger: string
        }
        Insert: {
          counts?: Json
          error?: string | null
          finished_at?: string | null
          id?: string
          ok?: boolean | null
          started_at?: string
          trigger: string
        }
        Update: {
          counts?: Json
          error?: string | null
          finished_at?: string | null
          id?: string
          ok?: boolean | null
          started_at?: string
          trigger?: string
        }
        Relationships: []
      }
      projectmail_settings: {
        Row: {
          connection_checked_at: string | null
          connection_detail: string | null
          connection_state: string
          consecutive_failures: number
          enabled: boolean
          id: boolean
          last_error: string | null
          last_error_at: string | null
          last_run_at: string | null
          last_success_at: string | null
          lease_token: string | null
          lease_until: string | null
          mailbox: string
          mailbox_user_id: string | null
          scheduler_armed: boolean
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          connection_checked_at?: string | null
          connection_detail?: string | null
          connection_state?: string
          consecutive_failures?: number
          enabled?: boolean
          id?: boolean
          last_error?: string | null
          last_error_at?: string | null
          last_run_at?: string | null
          last_success_at?: string | null
          lease_token?: string | null
          lease_until?: string | null
          mailbox?: string
          mailbox_user_id?: string | null
          scheduler_armed?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          connection_checked_at?: string | null
          connection_detail?: string | null
          connection_state?: string
          consecutive_failures?: number
          enabled?: boolean
          id?: boolean
          last_error?: string | null
          last_error_at?: string | null
          last_run_at?: string | null
          last_success_at?: string | null
          lease_token?: string | null
          lease_until?: string | null
          mailbox?: string
          mailbox_user_id?: string | null
          scheduler_armed?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      projectmail_task_candidates: {
        Row: {
          created_at: string
          decision: string
          id: string
          message_id: string
          norm_title: string
          source_quote: string
          task_id: string | null
          title: string
        }
        Insert: {
          created_at?: string
          decision: string
          id?: string
          message_id: string
          norm_title: string
          source_quote: string
          task_id?: string | null
          title: string
        }
        Update: {
          created_at?: string
          decision?: string
          id?: string
          message_id?: string
          norm_title?: string
          source_quote?: string
          task_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "projectmail_task_candidates_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "projectmail_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projectmail_task_candidates_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "internal_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      projectmail_wake_tokens: {
        Row: {
          created_at: string
          token_hash: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          token_hash: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          token_hash?: string
          used_at?: string | null
        }
        Relationships: []
      }
      publications: {
        Row: {
          attachment_url: string | null
          cover_image_url: string | null
          created_at: string
          id: string
          is_published: boolean
          members_only_content: string | null
          public_content: string
          published_at: string
          slug: string
          summary: string
          title: string
          updated_at: string
        }
        Insert: {
          attachment_url?: string | null
          cover_image_url?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          members_only_content?: string | null
          public_content?: string
          published_at?: string
          slug: string
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          attachment_url?: string | null
          cover_image_url?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          members_only_content?: string | null
          public_content?: string
          published_at?: string
          slug?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      push_device_tokens: {
        Row: {
          created_at: string
          device_token: string
          id: string
          platform: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          device_token: string
          id?: string
          platform?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_token?: string
          id?: string
          platform?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      register_enrichment_proposals: {
        Row: {
          created_at: string
          current_value: string | null
          field: string
          id: string
          location_key: string | null
          member_id: number
          proposed_value: string
          register_id: string | null
          resolutie_reden: string | null
          resolved_at: string | null
          resolved_by: string | null
          scope: string
          source: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_value?: string | null
          field: string
          id?: string
          location_key?: string | null
          member_id: number
          proposed_value: string
          register_id?: string | null
          resolutie_reden?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          scope?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_value?: string | null
          field?: string
          id?: string
          location_key?: string | null
          member_id?: number
          proposed_value?: string
          register_id?: string | null
          resolutie_reden?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          scope?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "register_enrichment_proposals_register_id_fkey"
            columns: ["register_id"]
            isOneToOne: false
            referencedRelation: "coffeeshop_register"
            referencedColumns: ["id"]
          },
        ]
      }
      removed_contact_emails: {
        Row: {
          email: string
          member_id: number
          operation_id: string
        }
        Insert: {
          email: string
          member_id: number
          operation_id: string
        }
        Update: {
          email?: string
          member_id?: number
          operation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "removed_contact_emails_operation_id_fkey"
            columns: ["operation_id"]
            isOneToOne: false
            referencedRelation: "contact_removal_operations"
            referencedColumns: ["id"]
          },
        ]
      }
      secure_document_views: {
        Row: {
          document_id: string
          id: string
          user_agent: string | null
          user_email: string | null
          user_id: string
          viewed_at: string
        }
        Insert: {
          document_id: string
          id?: string
          user_agent?: string | null
          user_email?: string | null
          user_id: string
          viewed_at?: string
        }
        Update: {
          document_id?: string
          id?: string
          user_agent?: string | null
          user_email?: string | null
          user_id?: string
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "secure_document_views_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "secure_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      secure_documents: {
        Row: {
          audience: string
          file_size_bytes: number | null
          id: string
          slug: string
          storage_path: string
          title: string
          uploaded_at: string
          uploaded_by: string
        }
        Insert: {
          audience?: string
          file_size_bytes?: number | null
          id?: string
          slug: string
          storage_path: string
          title: string
          uploaded_at?: string
          uploaded_by: string
        }
        Update: {
          audience?: string
          file_size_bytes?: number | null
          id?: string
          slug?: string
          storage_path?: string
          title?: string
          uploaded_at?: string
          uploaded_by?: string
        }
        Relationships: []
      }
      shop_logo_optout: {
        Row: {
          created_at: string
          member_id: number | null
          register_id: string
          uitgezet_door: string | null
          uitgezet_op: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          member_id?: number | null
          register_id: string
          uitgezet_door?: string | null
          uitgezet_op?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          member_id?: number | null
          register_id?: string
          uitgezet_door?: string | null
          uitgezet_op?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_logo_optout_register_id_fkey"
            columns: ["register_id"]
            isOneToOne: true
            referencedRelation: "coffeeshop_register"
            referencedColumns: ["id"]
          },
        ]
      }
      signup_email_proofs: {
        Row: {
          email: string
          user_id: string
          verified_at: string
        }
        Insert: {
          email: string
          user_id: string
          verified_at?: string
        }
        Update: {
          email?: string
          user_id?: string
          verified_at?: string
        }
        Relationships: []
      }
      support_attachments: {
        Row: {
          created_at: string
          file_name: string
          id: string
          message_id: string
          mime: string
          path: string
          size: number
          thread_id: string
          uploaded_by: string
        }
        Insert: {
          created_at?: string
          file_name: string
          id?: string
          message_id: string
          mime: string
          path: string
          size: number
          thread_id: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          file_name?: string
          id?: string
          message_id?: string
          mime?: string
          path?: string
          size?: number
          thread_id?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_attachments_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "support_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_attachments_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "support_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      support_messages: {
        Row: {
          author_kind: string
          author_user_id: string | null
          body: string
          channel: string
          client_key: string | null
          created_at: string
          id: string
          sent_at: string
          thread_id: string
          wa_error: string | null
          wa_message_id: string | null
          wa_status: string | null
        }
        Insert: {
          author_kind: string
          author_user_id?: string | null
          body: string
          channel: string
          client_key?: string | null
          created_at?: string
          id?: string
          sent_at?: string
          thread_id: string
          wa_error?: string | null
          wa_message_id?: string | null
          wa_status?: string | null
        }
        Update: {
          author_kind?: string
          author_user_id?: string | null
          body?: string
          channel?: string
          client_key?: string | null
          created_at?: string
          id?: string
          sent_at?: string
          thread_id?: string
          wa_error?: string | null
          wa_message_id?: string | null
          wa_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "support_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      support_threads: {
        Row: {
          admin_unread: boolean
          channel: string
          created_at: string
          id: string
          last_activity_at: string
          member_id: number
          member_unread: boolean
          project_id: string | null
          status: string
          subject: string
          user_id: string
          wa_link_id: string | null
        }
        Insert: {
          admin_unread?: boolean
          channel?: string
          created_at?: string
          id?: string
          last_activity_at?: string
          member_id: number
          member_unread?: boolean
          project_id?: string | null
          status?: string
          subject: string
          user_id: string
          wa_link_id?: string | null
        }
        Update: {
          admin_unread?: boolean
          channel?: string
          created_at?: string
          id?: string
          last_activity_at?: string
          member_id?: number
          member_unread?: boolean
          project_id?: string | null
          status?: string
          subject?: string
          user_id?: string
          wa_link_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_threads_wa_link_id_fkey"
            columns: ["wa_link_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_member_links"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      survey_completions: {
        Row: {
          completed_at: string
          id: string
          location_name: string | null
          survey_id: string
          user_id: string
        }
        Insert: {
          completed_at?: string
          id?: string
          location_name?: string | null
          survey_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          location_name?: string | null
          survey_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "survey_completions_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_questions: {
        Row: {
          id: string
          options: Json | null
          question_text: string
          question_type: string
          required: boolean
          sort_order: number
          survey_id: string
        }
        Insert: {
          id?: string
          options?: Json | null
          question_text: string
          question_type?: string
          required?: boolean
          sort_order?: number
          survey_id: string
        }
        Update: {
          id?: string
          options?: Json | null
          question_text?: string
          question_type?: string
          required?: boolean
          sort_order?: number
          survey_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "survey_questions_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_responses: {
        Row: {
          answer: Json
          id: string
          question_id: string
          respondent_email: string | null
          status: string
          submitted_at: string
          survey_id: string
        }
        Insert: {
          answer?: Json
          id?: string
          question_id: string
          respondent_email?: string | null
          status?: string
          submitted_at?: string
          survey_id: string
        }
        Update: {
          answer?: Json
          id?: string
          question_id?: string
          respondent_email?: string | null
          status?: string
          submitted_at?: string
          survey_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "survey_responses_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "survey_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "survey_responses_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      surveys: {
        Row: {
          active: boolean
          created_at: string
          created_by: string
          description: string | null
          id: string
          title: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          title: string
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          title?: string
        }
        Relationships: []
      }
      task_notifications: {
        Row: {
          body: string
          created_at: string
          event_key: string
          id: string
          kind: string
          push_attempts: number
          push_error: string | null
          push_last_attempt_at: string | null
          push_sent: number
          push_status: string
          push_total: number
          read_at: string | null
          recipient_id: string
          task_id: string
          title: string
        }
        Insert: {
          body?: string
          created_at?: string
          event_key: string
          id?: string
          kind?: string
          push_attempts?: number
          push_error?: string | null
          push_last_attempt_at?: string | null
          push_sent?: number
          push_status?: string
          push_total?: number
          read_at?: string | null
          recipient_id: string
          task_id: string
          title?: string
        }
        Update: {
          body?: string
          created_at?: string
          event_key?: string
          id?: string
          kind?: string
          push_attempts?: number
          push_error?: string | null
          push_last_attempt_at?: string | null
          push_sent?: number
          push_status?: string
          push_total?: number
          read_at?: string | null
          recipient_id?: string
          task_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_notifications_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "internal_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      topical_task_links: {
        Row: {
          confirmed_by: string
          last_attempt_at: string | null
          last_error: string | null
          planner_completed_at: string | null
          planner_match: string | null
          planner_plan_id: string | null
          planner_task_id: string | null
          source_ref: string
          task_id: string
          todo_completed_at: string | null
          todo_list_id: string | null
          todo_match: string | null
          todo_task_id: string | null
          todo_user_id: string | null
          updated_at: string
        }
        Insert: {
          confirmed_by?: string
          last_attempt_at?: string | null
          last_error?: string | null
          planner_completed_at?: string | null
          planner_match?: string | null
          planner_plan_id?: string | null
          planner_task_id?: string | null
          source_ref: string
          task_id: string
          todo_completed_at?: string | null
          todo_list_id?: string | null
          todo_match?: string | null
          todo_task_id?: string | null
          todo_user_id?: string | null
          updated_at?: string
        }
        Update: {
          confirmed_by?: string
          last_attempt_at?: string | null
          last_error?: string | null
          planner_completed_at?: string | null
          planner_match?: string | null
          planner_plan_id?: string | null
          planner_task_id?: string | null
          source_ref?: string
          task_id?: string
          todo_completed_at?: string | null
          todo_list_id?: string | null
          todo_match?: string | null
          todo_task_id?: string | null
          todo_user_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "topical_task_links_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: true
            referencedRelation: "internal_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      topical_todo_source: {
        Row: {
          account_display: string | null
          confirmed_at: string
          confirmed_by: string
          entra_user_id: string
          id: boolean
          list_id: string
          list_name: string | null
        }
        Insert: {
          account_display?: string | null
          confirmed_at?: string
          confirmed_by?: string
          entra_user_id: string
          id?: boolean
          list_id: string
          list_name?: string | null
        }
        Update: {
          account_display?: string | null
          confirmed_at?: string
          confirmed_by?: string
          entra_user_id?: string
          id?: boolean
          list_id?: string
          list_name?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      whatsapp_announcement_decisions: {
        Row: {
          announcement_id: string | null
          attempts: number
          author: string | null
          caption: string | null
          decided_at: string
          decision: string
          file_name: string | null
          last_error: string | null
          media_id: string | null
          media_mime: string | null
          wa_message_id: string
        }
        Insert: {
          announcement_id?: string | null
          attempts?: number
          author?: string | null
          caption?: string | null
          decided_at?: string
          decision: string
          file_name?: string | null
          last_error?: string | null
          media_id?: string | null
          media_mime?: string | null
          wa_message_id: string
        }
        Update: {
          announcement_id?: string | null
          attempts?: number
          author?: string | null
          caption?: string | null
          decided_at?: string
          decision?: string
          file_name?: string | null
          last_error?: string | null
          media_id?: string | null
          media_mime?: string | null
          wa_message_id?: string
        }
        Relationships: []
      }
      whatsapp_announcement_publishers: {
        Row: {
          authorized_by: string
          enabled: boolean
          phone: string
          updated_at: string
        }
        Insert: {
          authorized_by: string
          enabled?: boolean
          phone: string
          updated_at?: string
        }
        Update: {
          authorized_by?: string
          enabled?: boolean
          phone?: string
          updated_at?: string
        }
        Relationships: []
      }
      whatsapp_conversations: {
        Row: {
          archived: boolean
          created_at: string
          display_name: string | null
          id: string
          last_inbound_at: string | null
          last_message_at: string | null
          last_message_preview: string | null
          last_outbound_at: string | null
          member_id: number | null
          phone: string
          unread_count: number
          updated_at: string
        }
        Insert: {
          archived?: boolean
          created_at?: string
          display_name?: string | null
          id?: string
          last_inbound_at?: string | null
          last_message_at?: string | null
          last_message_preview?: string | null
          last_outbound_at?: string | null
          member_id?: number | null
          phone: string
          unread_count?: number
          updated_at?: string
        }
        Update: {
          archived?: boolean
          created_at?: string
          display_name?: string | null
          id?: string
          last_inbound_at?: string | null
          last_message_at?: string | null
          last_message_preview?: string | null
          last_outbound_at?: string | null
          member_id?: number | null
          phone?: string
          unread_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_conversations_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members_data"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_link_attempts: {
        Row: {
          at: string
          id: number
          phone: string
          success: boolean
        }
        Insert: {
          at?: string
          id?: never
          phone: string
          success: boolean
        }
        Update: {
          at?: string
          id?: never
          phone?: string
          success?: boolean
        }
        Relationships: []
      }
      whatsapp_link_codes: {
        Row: {
          code_hash: string
          created_at: string
          expires_at: string
          id: string
          used_at: string | null
          user_id: string
        }
        Insert: {
          code_hash: string
          created_at?: string
          expires_at: string
          id?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          expires_at?: string
          id?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      whatsapp_member_links: {
        Row: {
          id: string
          member_id: number
          phone: string
          revoked_at: string | null
          revoked_reason: string | null
          user_id: string
          verified_at: string
        }
        Insert: {
          id?: string
          member_id: number
          phone: string
          revoked_at?: string | null
          revoked_reason?: string | null
          user_id: string
          verified_at?: string
        }
        Update: {
          id?: string
          member_id?: number
          phone?: string
          revoked_at?: string | null
          revoked_reason?: string | null
          user_id?: string
          verified_at?: string
        }
        Relationships: []
      }
      whatsapp_messages: {
        Row: {
          body: string | null
          created_at: string
          direction: string
          error: string | null
          id: string
          media_id: string | null
          media_type: string | null
          media_url: string | null
          member_id: number | null
          message_type: string
          phone: string
          provider_status_times: Json
          read_by_us_at: string | null
          sent_by: string | null
          status: string
          template_name: string | null
          template_variables: Json | null
          timestamp: string
          updated_at: string
          wa_message_id: string | null
        }
        Insert: {
          body?: string | null
          created_at?: string
          direction: string
          error?: string | null
          id?: string
          media_id?: string | null
          media_type?: string | null
          media_url?: string | null
          member_id?: number | null
          message_type?: string
          phone: string
          provider_status_times?: Json
          read_by_us_at?: string | null
          sent_by?: string | null
          status?: string
          template_name?: string | null
          template_variables?: Json | null
          timestamp?: string
          updated_at?: string
          wa_message_id?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string
          direction?: string
          error?: string | null
          id?: string
          media_id?: string | null
          media_type?: string | null
          media_url?: string | null
          member_id?: number | null
          message_type?: string
          phone?: string
          provider_status_times?: Json
          read_by_us_at?: string | null
          sent_by?: string | null
          status?: string
          template_name?: string | null
          template_variables?: Json | null
          timestamp?: string
          updated_at?: string
          wa_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_messages_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members_data"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_participants: {
        Row: {
          created_at: string
          display_name: string
          id: string
          member_id: number | null
          note: string | null
          phone: string | null
          sort_key: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          member_id?: number | null
          note?: string | null
          phone?: string | null
          sort_key?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          member_id?: number | null
          note?: string | null
          phone?: string | null
          sort_key?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_participants_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members_data"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_preferences: {
        Row: {
          blocked: boolean
          created_at: string
          member_id: number
          opted_in: boolean
          opted_in_at: string | null
          opted_out_at: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          blocked?: boolean
          created_at?: string
          member_id: number
          opted_in?: boolean
          opted_in_at?: string | null
          opted_out_at?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          blocked?: boolean
          created_at?: string
          member_id?: number
          opted_in?: boolean
          opted_in_at?: string | null
          opted_out_at?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_preferences_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "members_data"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_templates: {
        Row: {
          body_text: string | null
          category: string
          created_at: string
          display_name: string | null
          id: string
          language: string
          last_synced_at: string | null
          meta_template_id: string | null
          name: string
          status: string
          updated_at: string
          variables: Json | null
        }
        Insert: {
          body_text?: string | null
          category?: string
          created_at?: string
          display_name?: string | null
          id?: string
          language?: string
          last_synced_at?: string | null
          meta_template_id?: string | null
          name: string
          status?: string
          updated_at?: string
          variables?: Json | null
        }
        Update: {
          body_text?: string | null
          category?: string
          created_at?: string
          display_name?: string | null
          id?: string
          language?: string
          last_synced_at?: string | null
          meta_template_id?: string | null
          name?: string
          status?: string
          updated_at?: string
          variables?: Json | null
        }
        Relationships: []
      }
      whatsapp_webhook_events: {
        Row: {
          attempts: number
          delivery_id: string
          event: string
          next_attempt_at: string
          parsed_messages: Json
          payload: Json
          processed_at: string | null
          processing_error: string | null
          received_at: string
        }
        Insert: {
          attempts?: number
          delivery_id: string
          event: string
          next_attempt_at?: string
          parsed_messages?: Json
          payload: Json
          processed_at?: string | null
          processing_error?: string | null
          received_at?: string
        }
        Update: {
          attempts?: number
          delivery_id?: string
          event?: string
          next_attempt_at?: string
          parsed_messages?: Json
          payload?: Json
          processed_at?: string | null
          processing_error?: string | null
          received_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      ledger_entries_v: {
        Row: {
          amount_excl: number | null
          amount_incl: number | null
          counts_in_totals: boolean | null
          deleted_at: string | null
          description: string | null
          doc_type: string | null
          dossier: string | null
          due_date: string | null
          entry_date: string | null
          excluded: boolean | null
          id: string | null
          informer_id: string | null
          invoice_number: string | null
          last_synced_at: string | null
          ledger_account: string | null
          line_item_id: string | null
          note: string | null
          open_amount: number | null
          paid_amount: number | null
          payment_date: string | null
          ponto_transaction_id: string | null
          relation_id: string | null
          relation_name: string | null
          relation_number: string | null
          status: string | null
          status_raw: string | null
          year: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ledger_entry_overrides_line_item_id_fkey"
            columns: ["line_item_id"]
            isOneToOne: false
            referencedRelation: "budget_line_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_payment_links_ponto_transaction_id_fkey"
            columns: ["ponto_transaction_id"]
            isOneToOne: true
            referencedRelation: "ponto_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      _list_vault_secret_names: { Args: never; Returns: string[] }
      admin_allocate_declaration: {
        Args: {
          _declaration_id: string
          _dossier: string
          _expected_updated_at: string
          _line_item_id: string
        }
        Returns: Json
      }
      advies_consume_code: {
        Args: { _audience: string; _code_hash: string }
        Returns: {
          code_challenge: string
          user_id: string
        }[]
      }
      advies_is_current_member: { Args: { _user_id: string }; Returns: boolean }
      advies_rate_limit: {
        Args: {
          _kind: string
          _max: number
          _subject_hash: string
          _window_seconds: number
        }
        Returns: boolean
      }
      agenda_claim_confirmations: {
        Args: {
          _channel: string
          _emails: string[]
          _event_id: string
          _source?: string
        }
        Returns: {
          email: string
        }[]
      }
      agenda_claim_invites: {
        Args: {
          _channel: string
          _emails: string[]
          _event_id: string
          _source?: string
        }
        Returns: {
          email: string
        }[]
      }
      agenda_claim_participant_mail: {
        Args: { _batch_id: string; _still_active: string[] }
        Returns: {
          email: string
        }[]
      }
      agenda_create_participant_mail_batch: {
        Args: {
          _attachments?: Json
          _batch_id: string
          _body: string
          _created_by: string
          _event_id: string
          _recipients: Json
          _subject: string
        }
        Returns: boolean
      }
      agenda_mark_confirmations: {
        Args: {
          _emails: string[]
          _event_id: string
          _note?: string
          _status: string
        }
        Returns: number
      }
      agenda_normalize_email: { Args: { _email: string }; Returns: string }
      agenda_outlook_dispatch: {
        Args: { _action: string; _event_id: string }
        Returns: undefined
      }
      announcement_name_matches: {
        Args: { _name: string; _text: string }
        Returns: boolean
      }
      announcement_sync_projects: { Args: { p_id: string }; Returns: number }
      apply_member_register_opgave: {
        Args: { _member_id: number }
        Returns: number
      }
      approved_supplier_owner: { Args: { p_org: string }; Returns: boolean }
      archive_member_with_renumber: {
        Args: { _member_id: number }
        Returns: number
      }
      bcd_canonical_locations: {
        Args: { _overlay: Json; base: Json; deleted: Json }
        Returns: Json
      }
      bcd_documenten_rate_hit: { Args: never; Returns: boolean }
      bcd_loc_deleted: { Args: { d: Json; l: Json }; Returns: boolean }
      bcd_loc_distance: { Args: { a: string; b: string }; Returns: number }
      bcd_loc_name: { Args: { a: string; b: string }; Returns: boolean }
      bcd_loc_norm: { Args: { t: string }; Returns: string }
      bcd_loc_physical: { Args: { a: Json; b: Json }; Returns: boolean }
      board_consolidation_finish: {
        Args: { _decision: string }
        Returns: string
      }
      board_consolidation_pairs: {
        Args: never
        Returns: {
          alias_email: string
          board_id: string
          canonical_id: string
          decision_key: string
          member_id: number
          person_name: string
          primary_email: string
          source_id: string
        }[]
      }
      board_consolidation_prepare: {
        Args: { _decision: string }
        Returns: string
      }
      board_consolidation_rollback: {
        Args: { _decision: string }
        Returns: string
      }
      board_minutes_adopt: {
        Args: { p_confirm: boolean; p_version: string }
        Returns: undefined
      }
      board_minutes_adopt_historical: {
        Args: { p_confirm: boolean; p_versions: string[] }
        Returns: number
      }
      board_minutes_assign_board: {
        Args: { p_action: string }
        Returns: undefined
      }
      board_minutes_attach: {
        Args: {
          p_hash: string
          p_name: string
          p_path: string
          p_size: number
          p_version: string
        }
        Returns: string
      }
      board_minutes_can_read: { Args: never; Returns: boolean }
      board_minutes_can_status: { Args: { p_task: string }; Returns: boolean }
      board_minutes_current_board: {
        Args: never
        Returns: {
          board_member_id: string
          name: string
          user_id: string
        }[]
      }
      board_minutes_import_formatted: {
        Args: {
          p_actions: Json
          p_date: string
          p_decisions: Json
          p_details: Json
          p_expected: string
          p_hash: string
          p_report: string
          p_source_id: string
          p_source_text: string
          p_title: string
          p_url: string
        }
        Returns: string
      }
      board_minutes_import_report: {
        Args: {
          p_category: string
          p_date: string
          p_date_known: boolean
          p_details: Json
          p_hash: string
          p_report: string
          p_source_id: string
          p_source_text: string
          p_subcategory: string
          p_title: string
          p_year: number
        }
        Returns: string
      }
      board_minutes_import_revision: {
        Args: {
          p_actions: Json
          p_date: string
          p_decisions: Json
          p_details: Json
          p_hash: string
          p_report: string
          p_source: string
          p_source_id: string
          p_source_text: string
          p_title: string
          p_url: string
        }
        Returns: string
      }
      board_minutes_save: {
        Args: {
          p_actions: Json
          p_confirm: boolean
          p_date: string
          p_decisions: Json
          p_expected: string
          p_meeting: string
          p_report: string
          p_source: string
          p_source_id: string
          p_title: string
          p_url: string
        }
        Returns: string
      }
      board_minutes_save_action_revision: {
        Args: { p_input: Json }
        Returns: string
      }
      board_minutes_save_revision: {
        Args: {
          p_actions: Json
          p_confirm: boolean
          p_date: string
          p_decisions: Json
          p_expected: string
          p_file_hash: string
          p_meeting: string
          p_report: string
          p_source: string
          p_source_id: string
          p_title: string
          p_url: string
        }
        Returns: string
      }
      board_minutes_set_category: {
        Args: { p_category: string; p_meeting: string; p_subcategory: string }
        Returns: undefined
      }
      board_minutes_set_task_status: {
        Args: { p_completed: boolean; p_task: string }
        Returns: undefined
      }
      board_minutes_sync_tasks: {
        Args: { p_activate?: boolean; p_version: string }
        Returns: number
      }
      board_minutes_task_assignment: {
        Args: { p_action: string; p_confirm: boolean; p_users: string[] }
        Returns: undefined
      }
      board_minutes_task_staff: {
        Args: never
        Returns: {
          aliases: string[]
          name: string
          user_id: string
        }[]
      }
      board_minutes_tasks: { Args: { p_version: string }; Returns: Json }
      can_read_whatsapp_inbox: { Args: { _user_id: string }; Returns: boolean }
      claim_internal_task: { Args: { _task_id: string }; Returns: boolean }
      claim_member_login_link: { Args: { _email: string }; Returns: boolean }
      cleanup_expired_mfa_codes: { Args: never; Returns: undefined }
      compact_key: { Args: { _v: string }; Returns: string }
      contact_access_check: { Args: never; Returns: undefined }
      contact_account_active: { Args: never; Returns: boolean }
      contact_email_parts: { Args: { v: string }; Returns: string[] }
      contact_removal_finish: {
        Args: { _actor: string; _id: string }
        Returns: undefined
      }
      contact_removal_prepare: {
        Args: {
          _actor: string
          _confirm?: boolean
          _member: number
          _patch: Json
        }
        Returns: Json
      }
      contact_removed_items: { Args: { b: Json; n: Json }; Returns: Json[] }
      declaration_default_line_item: {
        Args: { _expense_date: string; _type: string; _year: number }
        Returns: string
      }
      declaration_push_claim: {
        Args: { _declaration?: string; _limit?: number }
        Returns: {
          declaration_id: string
          id: string
          lock_token: string
          push_attempts: number
          recipient_id: string
        }[]
      }
      declaration_push_finish: {
        Args: {
          _error: string
          _id: string
          _lock: string
          _sent: number
          _status: string
          _total: number
        }
        Returns: boolean
      }
      declaration_push_recipients: { Args: never; Returns: string[] }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      dir_loc_del_identity: { Args: { _loc: Json }; Returns: string }
      dir_loc_deleted: {
        Args: { _deleted: string[]; _loc: Json }
        Returns: boolean
      }
      dir_loc_identity: { Args: { _loc: Json }; Returns: string }
      dir_loc_match: { Args: { _a: Json; _b: Json }; Returns: boolean }
      dir_norm: { Args: { _v: string }; Returns: string }
      dir_pick: { Args: { _keys: string[]; _obj: Json }; Returns: Json }
      email_queue_dispatch: { Args: never; Returns: undefined }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      ensure_member_link: { Args: never; Returns: number }
      find_shop_match: {
        Args: { _naam: string; _plaats: string }
        Returns: {
          member_id: number
          member_type: string
          naam: string
        }[]
      }
      generate_agenda_share_code: { Args: never; Returns: string }
      get_agenda_board_attendance: {
        Args: never
        Returns: {
          event_id: string
          functie: string
          guests: number
          naam: string
        }[]
      }
      get_agenda_share: {
        Args: { _code: string }
        Returns: {
          cancel_reason: string
          cancelled_at: string
          end_time: string
          event_date: string
          event_type: string
          id: string
          image_path: string
          location: string
          start_time: string
          title: string
        }[]
      }
      get_board_members_public: {
        Args: never
        Returns: {
          bond_email: string
          coffeeshop: string
          coffeeshop_plaats: string
          created_at: string
          email: string
          functie: string
          id: string
          lid_id: number
          lid_ids: number[]
          naam: string
          sort_order: number
          telefoon: string
          type: string
          updated_at: string
        }[]
      }
      get_member_bank_aggregate: {
        Args: never
        Returns: {
          aantal: number
          bank_code: string
          totaal_leden: number
        }[]
      }
      get_member_bank_groups: {
        Args: never
        Returns: {
          aantal: number
          bank: string
          totaal_leden: number
        }[]
      }
      get_member_id_for_email: { Args: { _email: string }; Returns: number }
      get_member_project_status: {
        Args: never
        Returns: {
          description: string
          id: string
          status: string
          status_date: string
          timeline: Json
          title: string
        }[]
      }
      get_member_psp_groups: {
        Args: never
        Returns: {
          aantal: number
          naam: string
          pct: number
        }[]
      }
      get_member_register_logos: {
        Args: never
        Returns: {
          location_key: string
          logo_url: string
          member_id: number
        }[]
      }
      get_members_directory: {
        Args: never
        Returns: {
          data: Json
          id: number
          member_type: string
        }[]
      }
      get_members_for_extern: { Args: { _org_id: string }; Returns: Json }
      get_membership_request_status: {
        Args: { _email: string }
        Returns: {
          created_at: string
          has_login: boolean
          status: string
        }[]
      }
      get_my_contribution_invoices: {
        Args: { _year?: number }
        Returns: {
          amount_incl: number
          due_date: string
          entry_date: string
          invoice_number: string
          member_id: number
          open_amount: number
          paid_amount: number
          status: string
          year: number
        }[]
      }
      get_register_link_summary: {
        Args: never
        Returns: {
          actieve_shops: number
          bevestigde_koppelingen: number
          gekoppelde_leden: number
          vervallen_koppelingen: number
        }[]
      }
      get_register_plaats_stats: {
        Args: never
        Returns: {
          aantal: number
          plaats: string
        }[]
      }
      get_representation_stats: {
        Args: never
        Returns: {
          gekoppelde_registershops: number
          gemeente: string
          koppelingen_zonder_vestiging: number
          landelijke_shops: number
          niet_gekoppelde_locaties: number
          vertegenwoordigde_shops: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      identity_is_retired: { Args: { _uid: string }; Returns: boolean }
      identity_survey_completions: {
        Args: { _survey?: string }
        Returns: {
          id: string
          location_name: string
          survey_id: string
          user_id: string
        }[]
      }
      is_board_member: { Args: { _user_id: string }; Returns: boolean }
      is_contribution_exempt: {
        Args: { _member_id: number; _year: number }
        Returns: boolean
      }
      is_contribution_exempt_shop: {
        Args: {
          _member_id: number
          _naam: string
          _plaats: string
          _year: number
        }
        Returns: boolean
      }
      is_declaration_approver: { Args: { _user_id: string }; Returns: boolean }
      is_pcn_reviewer: { Args: { _user_id: string }; Returns: boolean }
      is_treasurer: { Args: { _user_id: string }; Returns: boolean }
      ledger_override_is_automatic: {
        Args: {
          _o: Database["public"]["Tables"]["ledger_entry_overrides"]["Row"]
        }
        Returns: boolean
      }
      list_internal_staff: {
        Args: never
        Returns: {
          email: string
          user_id: string
        }[]
      }
      list_internal_staff_names: {
        Args: never
        Returns: {
          email: string
          full_name: string
          user_id: string
        }[]
      }
      login_alias_admin_link: {
        Args: { _actor: string; _alias_email: string }
        Returns: string
      }
      login_alias_admin_request: {
        Args: {
          _actor: string
          _email: string
          _kind: string
          _user_id: string
        }
        Returns: {
          alias_id: string
          code: string
        }[]
      }
      login_alias_approve: {
        Args: { _actor: string; _alias_id: string; _note: string }
        Returns: boolean
      }
      login_alias_board_link: {
        Args: { _actor: string; _board_id: string }
        Returns: string
      }
      login_alias_board_status: {
        Args: never
        Returns: {
          alias_email: string
          blocker: string
          board_id: string
          person_email: string
          person_label: string
          status: string
        }[]
      }
      login_alias_designation_status: {
        Args: never
        Returns: {
          alias_email: string
          alias_status: string
          has_account: boolean
          person_email: string
          person_label: string
        }[]
      }
      login_alias_rate_ok: {
        Args: { _key: string; _max: number; _window: string }
        Returns: boolean
      }
      login_alias_request: {
        Args: { _email: string; _kind: string; _user_id: string }
        Returns: {
          alias_id: string
          code: string
        }[]
      }
      login_alias_resolve: {
        Args: { _client_key: string; _email: string }
        Returns: {
          is_alias: boolean
          user_id: string
        }[]
      }
      login_alias_revoke: {
        Args: { _actor: string; _alias_id: string }
        Returns: boolean
      }
      login_alias_verify: {
        Args: { _alias_id: string; _code: string; _user_id: string }
        Returns: boolean
      }
      login_aliases_on: { Args: never; Returns: boolean }
      mark_task_notifications_read: {
        Args: { _ids: string[] }
        Returns: number
      }
      member_directory_payload: {
        Args: { _base: Json; _overlay: Json }
        Returns: Json
      }
      member_reconfirmation_answer: {
        Args: { _confirm?: boolean; _hash: string }
        Returns: Json
      }
      member_reconfirmation_claim: {
        Args: { _actor: string; _claim: string; _hash: string; _id: string }
        Returns: Json
      }
      member_reconfirmation_finish: {
        Args: {
          _claim: string
          _http?: number
          _id: string
          _provider_id?: string
          _status: string
        }
        Returns: undefined
      }
      member_reconfirmation_recipient: {
        Args: { _member: number }
        Returns: Json
      }
      member_registered_emails: {
        Args: { _member_id: number }
        Returns: {
          email: string
        }[]
      }
      member_verloop_items: { Args: { _plan: string }; Returns: Json }
      merge_member_locations: {
        Args: { _base: Json; _overlay: Json }
        Returns: Json
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      ms_import_apply_agenda: {
        Args: {
          _actor: string
          _calendar: string
          _complete: boolean
          _from: string
          _items: Json
          _to: string
        }
        Returns: Json
      }
      ms_import_apply_planner: {
        Args: {
          _actor: string
          _bucket: string
          _complete: boolean
          _items: Json
        }
        Returns: Json
      }
      ms_import_configure: {
        Args: { _actor: string; _patch: Json }
        Returns: undefined
      }
      next_member_number: { Args: never; Returns: number }
      normalize_gemeente: { Args: { _naam: string }; Returns: string }
      normalize_shop_naam: { Args: { _naam: string }; Returns: string }
      outlook_deadline_admin: { Args: never; Returns: undefined }
      outlook_deadline_claim: { Args: never; Returns: Json }
      outlook_deadline_configure: {
        Args: { _actor: string; _enabled: boolean }
        Returns: undefined
      }
      outlook_deadline_enqueue: { Args: { _id: string }; Returns: undefined }
      outlook_deadline_finish: {
        Args: { _actor: string; _lock: string; _result: Json; _task: string }
        Returns: undefined
      }
      outlook_deadline_scheduler_actor: { Args: never; Returns: string }
      outlook_deadline_scheduler_claim: { Args: never; Returns: Json }
      outlook_deadline_scheduler_status: { Args: never; Returns: Json }
      outlook_deadline_scheduler_tick: { Args: never; Returns: undefined }
      outlook_deadline_scheduler_valid: {
        Args: { _lock: string; _revision: number; _task: string }
        Returns: boolean
      }
      outlook_deadline_valid: {
        Args: { _lock: string; _revision: number; _task: string }
        Returns: boolean
      }
      projectmail_acquire: {
        Args: { _seconds: number; _token: string }
        Returns: boolean
      }
      projectmail_configure: {
        Args: { _actor: string; _enabled: boolean }
        Returns: Json
      }
      projectmail_consume_wake: { Args: { _token: string }; Returns: boolean }
      projectmail_release: { Args: { _token: string }; Returns: undefined }
      projectmail_resolve_review: { Args: { _id: string }; Returns: undefined }
      projectmail_scheduler_status: { Args: never; Returns: Json }
      projectmail_scheduler_tick: { Args: never; Returns: undefined }
      projectmail_set_active: {
        Args: { _active: boolean; _project: string }
        Returns: undefined
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      register_telt_mee: {
        Args: {
          _raw: Json
          _status: string
          _telt_mee: boolean
          _vervallen: boolean
        }
        Returns: boolean
      }
      seed_board_registrations: {
        Args: { _event_id: string }
        Returns: undefined
      }
      send_welcome_email_admin: {
        Args: {
          _body: string
          _idempotency_key: string
          _recipient: string
          _subject: string
        }
        Returns: number
      }
      set_vault_secret: {
        Args: { _name: string; _value: string }
        Returns: undefined
      }
      signup_verified_email: { Args: never; Returns: string }
      submit_sticker_request: {
        Args: {
          p_aanvrager: string
          p_answers: Json
          p_coffeeshop: string
          p_location?: string
        }
        Returns: string
      }
      submit_verified_external_signup: {
        Args: { p_contact: string; p_name: string; p_type: string }
        Returns: string
      }
      support_add_attachment: {
        Args: {
          p_file_name: string
          p_message: string
          p_path: string
          p_thread: string
        }
        Returns: string
      }
      support_admin_reply: {
        Args: { p_body: string; p_client_key: string; p_thread: string }
        Returns: string
      }
      support_admin_set_status: {
        Args: { p_status: string; p_thread: string }
        Returns: undefined
      }
      support_admin_threads: {
        Args: never
        Returns: {
          admin_unread: boolean
          channel: string
          id: string
          last_activity_at: string
          link_active: boolean
          member_id: number
          member_name: string
          project_id: string
          status: string
          subject: string
        }[]
      }
      support_admin_wa_revoke: { Args: { p_link: string }; Returns: undefined }
      support_can_read_thread: { Args: { _thread: string }; Returns: boolean }
      support_create_thread: {
        Args: {
          p_body: string
          p_client_key: string
          p_project_id: string
          p_subject: string
        }
        Returns: string
      }
      support_mark_read: { Args: { p_thread: string }; Returns: undefined }
      support_member_id: { Args: { _uid: string }; Returns: number }
      support_member_reply: {
        Args: { p_body: string; p_client_key: string; p_thread: string }
        Returns: string
      }
      support_my_member_id: { Args: never; Returns: number }
      support_wa_create_code: { Args: never; Returns: string }
      support_wa_finish_reply: {
        Args: {
          p_error: string
          p_message: string
          p_outcome: string
          p_wa_id: string
        }
        Returns: undefined
      }
      support_wa_reserve_reply: {
        Args: { p_body: string; p_client_key: string; p_thread: string }
        Returns: Json
      }
      support_wa_unlink: { Args: never; Returns: undefined }
      sync_member_allowed_emails: {
        Args: { _member_id: number }
        Returns: undefined
      }
      topical_complete_local_only: {
        Args: { _task_id: string }
        Returns: string
      }
      trigger_agenda_outlook_sync: {
        Args: { _action?: string; _event_id: string }
        Returns: number
      }
      trigger_beleidsmonitor_sync: { Args: never; Returns: number }
      trigger_coffeeshopregister_sync: { Args: never; Returns: number }
      trigger_informer_sync: { Args: { _action?: string }; Returns: number }
      trigger_prepare_contribution_invoices: {
        Args: { _dry_run?: boolean; _member_id?: number }
        Returns: number
      }
      trigger_register_enrichment: { Args: never; Returns: number }
      trigger_register_enrichment_scoped: {
        Args: { _member_id?: number; _register_id?: string }
        Returns: number
      }
      trigger_register_shop_enrichment: {
        Args: { _only_members?: boolean }
        Returns: number
      }
      trigger_topical_sync: { Args: never; Returns: number }
      whatsapp_attachment_claim: {
        Args: { p_limit?: number }
        Returns: {
          media_id: string
          media_mime: string
          wa_message_id: string
        }[]
      }
      whatsapp_attachment_complete: {
        Args: {
          p_id: string
          p_mime: string
          p_path: string
          p_sha256: string
          p_size: number
        }
        Returns: string
      }
      whatsapp_attachment_fail: {
        Args: { p_error: string; p_final?: boolean; p_id: string }
        Returns: undefined
      }
      whatsapp_connector_process: {
        Args: { p_delivery_id: string }
        Returns: boolean
      }
      whatsapp_connector_receive: {
        Args: {
          p_delivery_id: string
          p_event: string
          p_messages: Json
          p_payload: Json
        }
        Returns: undefined
      }
      whatsapp_connector_recover: { Args: never; Returns: undefined }
      whatsapp_ingest_message: {
        Args: {
          p_body: string
          p_media_type: string
          p_message_type: string
          p_phone: string
          p_preview: string
          p_profile_name: string
          p_sent_at: string
          p_wa_message_id: string
        }
        Returns: boolean
      }
      whatsapp_ingest_verified: {
        Args: { p_message: Json; p_parsed: Json; p_recipient: string }
        Returns: undefined
      }
      whatsapp_is_link_command: { Args: { p_text: string }; Returns: boolean }
      whatsapp_mark_conversation_read: {
        Args: { p_conversation_id: string }
        Returns: number
      }
      whatsapp_publish_forwarded: {
        Args: { p_message: Json; p_recipient: string }
        Returns: undefined
      }
      whatsapp_set_publisher: {
        Args: { p_enabled: boolean; p_phone: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user" | "extern" | "inhuur"
      edit_request_status: "pending" | "approved" | "rejected"
      faq_audience: "public" | "members"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user", "extern", "inhuur"],
      edit_request_status: ["pending", "approved", "rejected"],
      faq_audience: ["public", "members"],
    },
  },
} as const
