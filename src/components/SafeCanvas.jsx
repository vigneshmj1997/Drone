import { Component } from 'react'

/**
 * Keeps a WebGL failure (old GPU, lost context, blocked hardware acceleration)
 * from taking the whole page down: the 3D layer is simply dropped.
 */
export default class SafeCanvas extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.warn('3D view disabled:', error)
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children
  }
}
