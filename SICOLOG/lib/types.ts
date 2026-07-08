// Auto-generated types matching the Supabase schema

export type SicoStatus = 'active' | 'suspended' | 'pending'
export type MemberRole = 'supervisor' | 'driller' | 'helper' | 'geologist'
export type NsicoCategory =
  | 'consultant' | 'project_owner' | 'gov_jkr' | 'gov_jps'
  | 'gov_span' | 'gov_tnb' | 'local_authority' | 'developer' | 'other'
export type SiproStatus = 'active' | 'pending_auth' | 'review' | 'completed' | 'cancelled'
export type BhStatus = 'pending' | 'in_progress' | 'complete'
export type AccessStatus = 'pending' | 'approved' | 'rejected'
export type SampleType = 'disturbed' | 'undisturbed' | 'rock'

export interface SicoFirm {
  id: string
  sico_id: string
  co_name: string
  ssm_no: string
  co_address: string
  contact_name: string
  contact_tel: string
  contact_email: string
  status: SicoStatus
  created_at: string
  updated_at: string
}

export interface SicoTeamMember {
  id: string
  member_id: string
  sico_firm_id: string
  role: MemberRole
  full_name: string
  tel_no: string
  cidb_no: string
  status: string
  auth_user_id?: string
  created_at: string
  updated_at: string
  // joined
  sico_firms?: SicoFirm
}

export interface NsicoOrg {
  id: string
  nsico_id: string
  org_name: string
  category: NsicoCategory
  ssm_no?: string
  co_address: string
  contact_name: string
  contact_tel: string
  contact_email: string
  status: SicoStatus
  auth_user_id?: string
  created_at: string
  updated_at: string
}

export interface SiproProject {
  id: string
  sipro_id: string
  title: string
  start_date?: string
  project_owner_id?: string
  sico_firm_id?: string
  negeri: string
  daerah: string
  mukim?: string
  seksyen?: string
  bh_quantity: number
  mp_quantity: number
  other_tests?: string
  bh_depth?: number
  spt_type: string
  sampling_type: string
  status: SiproStatus
  registered_by?: string
  created_at: string
  updated_at: string
  // joined
  nonsico_orgs?: NsicoOrg
  sico_firms?: SicoFirm
}

export interface SiproAccessRequest {
  id: string
  sipro_id: string
  nsico_id: string
  purpose?: string
  status: AccessStatus
  requested_at: string
  reviewed_by?: string
  reviewed_at?: string
  access_level?: string
  // joined
  sipro_projects?: SiproProject
  nonsico_orgs?: NsicoOrg
}

export interface Borehole {
  id: string
  bh_id: string
  sipro_id: string
  bh_date?: string
  planned_depth?: number
  actual_depth?: number
  latitude?: number
  longitude?: number
  gps_accuracy?: number
  spt_interval: string
  sampling_type?: string
  borehole_test?: string
  supervisor_id?: string
  driller_id?: string
  helper_id?: string
  geologist_id?: string
  status: BhStatus
  created_at: string
  updated_at: string
  // joined
  sipro_projects?: SiproProject
  supervisor?: SicoTeamMember
  driller?: SicoTeamMember
}

export interface BhSpt {
  id: string
  bh_id: string
  depth_m: number
  seating_drive?: number
  n1?: number
  n2?: number
  n3?: number
  n_value: number
  soil_description?: string
  created_at: string
}

export interface BhPhoto {
  id: string
  bh_id: string
  storage_path: string
  photo_type?: string
  caption?: string
  taken_at?: string
  uploaded_at: string
}

export interface Sample {
  id: string
  sample_id: string
  sample_type: SampleType
  bh_id?: string
  sipro_id: string
  depth_from?: number
  depth_to?: number
  description?: string
  tested_by?: string
  created_at: string
  // joined
  boreholes?: Borehole
}

export interface MpProbe {
  id: string
  mp_id: string
  sipro_id: string
  mp_date?: string
  latitude?: number
  longitude?: number
  supervisor_id?: string
  driller_id?: string
  helper_id?: string
  geologist_id?: string
  status: string
  created_at: string
  // joined
  sipro_projects?: SiproProject
  mp_readings?: MpReading[]
}

export interface MpReading {
  id: string
  mp_id: string
  depth_m: number
  blows: number
  remarks?: string
  created_at: string
}
