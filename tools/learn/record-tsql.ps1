# Runs T-SQL examples on SQL Server LocalDB and writes every result set as JSON.
# Uses PowerShell 5.1's built-in System.Data.SqlClient: nothing to compile.
# Each example runs in its own transaction, which is rolled back afterwards.
param(
  [Parameter(Mandatory = $true)][string]$Jobs,
  [Parameter(Mandatory = $true)][string]$Out,
  [string]$Server = '(localdb)\MSSQLLocalDB',
  [string]$Database = 'CodeKattaVerify'
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Web.Extensions
$json = New-Object System.Web.Script.Serialization.JavaScriptSerializer
$json.MaxJsonLength = 67108864

# Not $jobs: PowerShell names are case-insensitive, and the [string]$Jobs
# parameter would silently turn the parsed list back into one string.
$jobList = $json.DeserializeObject([System.IO.File]::ReadAllText($Jobs, [System.Text.Encoding]::UTF8))
$base = "Server=$Server;Integrated Security=true;Connect Timeout=90"

$conn = New-Object System.Data.SqlClient.SqlConnection $base
$conn.Open()
$cmd = $conn.CreateCommand()
$cmd.CommandText = "IF DB_ID('$Database') IS NULL CREATE DATABASE [$Database]; SELECT @@VERSION;"
$version = ([string]$cmd.ExecuteScalar()).Split("`n")[0].Trim()
$conn.Close()

$results = [System.Collections.Generic.Dictionary[string,object]]::new()
foreach ($job in $jobList) {
  $conn = New-Object System.Data.SqlClient.SqlConnection "$base;Database=$Database"
  $conn.Open()
  $tx = $conn.BeginTransaction()
  $entry = [System.Collections.Generic.Dictionary[string,object]]::new()
  try {
    $cmd = $conn.CreateCommand()
    $cmd.Transaction = $tx
    $cmd.CommandText = "SET NOCOUNT ON;`n" + $job['setup'] + "`n" + $job['code']
    $reader = $cmd.ExecuteReader()
    $sets = [System.Collections.ArrayList]::new()
    do {
      if ($reader.FieldCount -gt 0) {
        $columns = [System.Collections.ArrayList]::new()
        for ($i = 0; $i -lt $reader.FieldCount; $i++) { [void]$columns.Add($reader.GetName($i)) }
        $rows = [System.Collections.ArrayList]::new()
        while ($reader.Read()) {
          $row = [System.Collections.ArrayList]::new()
          for ($i = 0; $i -lt $reader.FieldCount; $i++) {
            if ($reader.IsDBNull($i)) { [void]$row.Add($null) } else { [void]$row.Add($reader.GetValue($i)) }
          }
          [void]$rows.Add($row)
        }
        $set = [System.Collections.Generic.Dictionary[string,object]]::new()
        $set['columns'] = $columns
        $set['rows'] = $rows
        [void]$sets.Add($set)
      }
    } while ($reader.NextResult())
    $reader.Close()
    $entry['sets'] = $sets
  }
  catch {
    $entry['sets'] = [System.Collections.ArrayList]::new()
    $entry['error'] = $_.Exception.InnerException.Message
    if (-not $entry['error']) { $entry['error'] = $_.Exception.Message }
  }
  finally {
    try { $tx.Rollback() } catch { }
    $conn.Close()
  }
  $results[$job['id']] = $entry
}

$outObj = [System.Collections.Generic.Dictionary[string,object]]::new()
$outObj['server'] = $version
$outObj['results'] = $results
[System.IO.File]::WriteAllText($Out, $json.Serialize($outObj), (New-Object System.Text.UTF8Encoding $false))
Write-Output "$($results.Count) examples recorded on $version"
