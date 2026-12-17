// @ts-nocheck
export const gettheactdate = () => {
  let today = new Date()
  let date = ''

  if (today.getMonth() + 1 < '10') {
    date =
      today.getFullYear() +
      '-0' +
      (today.getMonth() + 1) +
      '-' +
      today.getDate()
  }
  if (today.getDate() < '10') {
    date =
      today.getFullYear() +
      '-' +
      (today.getMonth() + 1) +
      '-0' +
      today.getDate()
  }
  if (today.getDate() < '10' && today.getMonth() + 1 < '10') {
    date =
      today.getFullYear() +
      '-0' +
      (today.getMonth() + 1) +
      '-0' +
      today.getDate()
  }
  if (today.getDate() >= '10' && today.getMonth() + 1 >= '10') {
    date =
      today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate()
  }

  return date
}

export const getFormattedTimetocomp = () => {
  let date = new Date()
  const timeComponents = [date.getHours(), date.getMinutes(), date.getSeconds()]
  return timeComponents
    .map((component) => {
      const pad = component < 10 ? '0' : ''
      return pad + component
    })
    .join(':')
}
export const getFormattedTime = () => {
  let date = new Date()
  const timeComponents = [date.getHours(), date.getMinutes()]
  return timeComponents
    .map((component) => {
      const pad = component < 10 ? '0' : ''
      return pad + component
    })
    .join(':')
}

export const fixtime = (dateeeee) => {
  let today = new Date(dateeeee)
  let date = ''

  if (today.getMonth() + 1 < '10') {
    date =
      today.getFullYear() +
      '-0' +
      (today.getMonth() + 1) +
      '-' +
      today.getDate()
  }
  if (today.getDate() < '10') {
    date =
      today.getFullYear() +
      '-' +
      (today.getMonth() + 1) +
      '-0' +
      today.getDate()
  }
  if (today.getDate() < '10' && today.getMonth() + 1 < '10') {
    date =
      today.getFullYear() +
      '-0' +
      (today.getMonth() + 1) +
      '-0' +
      today.getDate()
  }
  if (today.getDate() >= '10' && today.getMonth() + 1 >= '10') {
    date =
      today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate()
  }

  return date
}
export function GetDate(da) {
  const date = new Date(da) // Replace this with your Date object

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0') // Adding 1 to month as getMonth() returns 0-indexed month
  const day = String(date.getDate()).padStart(2, '0')

  const formattedDate = `${year}-${month}-${day}`
  return formattedDate
}
