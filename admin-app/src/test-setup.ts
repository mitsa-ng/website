// jsdom has no modal <dialog>. Mirror what Chromium does: close() returns focus to the
// element focused before showModal(), but only while the dialog is still in the document.
const openers = new WeakMap<HTMLDialogElement, Element | null>()

HTMLDialogElement.prototype.showModal = function () {
  openers.set(this, document.activeElement)
  this.open = true
}

HTMLDialogElement.prototype.close = function () {
  this.open = false
  const opener = openers.get(this)
  if (this.isConnected && opener instanceof HTMLElement) opener.focus()
}
