import classNames from 'classnames'
import { TICKET_STATUS_OPTIONS } from 'models/ticket'
import type { StatusFilterProps } from './interface'
import './style.scss'

const StatusFilter = ({ value, onChange }: StatusFilterProps) => {
  return (
    <div className="status-filter" role="tablist" aria-label="Filter tickets by status">
      {TICKET_STATUS_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={option.value === value}
          className={classNames('status-filter__option', {
            'status-filter__option--active': option.value === value
          })}
          onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  )
}

export default StatusFilter
