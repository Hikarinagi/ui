import {
  Panel,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@hina-ui/react'

const releases = [
  { version: '1.7.16', date: 'Oct 19', changes: 3 },
  { version: '1.7.15', date: 'Oct 18', changes: 5 },
  { version: '1.7.14', date: 'Oct 17', changes: 2 },
]

export default function Demo() {
  return (
    <Panel title="Releases" count={releases.length} padded={false} className="w-96">
      <Table variant="secondary">
        <TableHeader>
          <TableRow>
            <TableHead>Version</TableHead>
            <TableHead>Date</TableHead>
            <TableHead align="end">Changes</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {releases.map(release => (
            <TableRow key={release.version}>
              <TableCell>{release.version}</TableCell>
              <TableCell>{release.date}</TableCell>
              <TableCell align="end">{release.changes}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Panel>
  )
}
