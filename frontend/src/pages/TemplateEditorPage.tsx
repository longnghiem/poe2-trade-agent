import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { TemplateIn } from '../api/templates'
import { TemplateForm } from '../components/TemplateForm'
import { useCreateTemplate, useTemplate, useUpdateTemplate } from '../hooks/useTemplates'
import { loadLastFolder } from '../lib/lastFolder'
import { mutedTextCls, statusErrorTextCls } from '../styles'

/** The values a new template starts with. */
const EMPTY_TEMPLATE: TemplateIn = {
  name: '',
  folder: null,
  tags: [],
  search_text: null,
  category: null,
  rarity: null,
  corrupted: null,
  stat_groups: [],
  status_option: 'securable',
  max_price: null,
  price_currency: null,
  item_filters: {},
  is_public: false,
  is_favorite: false,
}

export function TemplateEditorPage() {
  // Set on /templates/:id/edit; missing on /templates/new.
  // The form shows the title: the template's name, or "New template".
  const { id } = useParams()
  return id ? <EditTemplate id={id} /> : <NewTemplate />
}

/** The empty form; saving creates the template and goes back to the list. */
function NewTemplate() {
  const navigate = useNavigate()
  const createMutation = useCreateTemplate()
  // ?folder=Boots, from "+" next to Folders in the sidebar.
  const [searchParams] = useSearchParams()
  // Starts in the folder from the address, or else in the folder of the last saved template.
  const [initialValues] = useState(() => ({
    ...EMPTY_TEMPLATE,
    folder: searchParams.get('folder') ?? loadLastFolder(),
  }))
  return (
    <TemplateForm
      initialValues={initialValues}
      onSubmit={(data) => createMutation.mutate(data, { onSuccess: () => navigate('/') })}
      isPending={createMutation.isPending}
      error={createMutation.error}
    />
  )
}

/** Loads the template, then shows the form with its values; saving replaces it. */
function EditTemplate({ id }: { id: string }) {
  const navigate = useNavigate()
  const { data: template, error, isPending } = useTemplate(id)
  const updateMutation = useUpdateTemplate()

  if (isPending) {
    return <p className={mutedTextCls}>Loading...</p>
  }
  if (error) {
    return <p className={statusErrorTextCls}>{error.message}</p>
  }
  return (
    <TemplateForm
      initialValues={template}
      onSubmit={(data) => updateMutation.mutate({ id, data }, { onSuccess: () => navigate('/') })}
      isPending={updateMutation.isPending}
      error={updateMutation.error}
    />
  )
}
