// One isolated directory for files uploaded from the publishing account.
// Leave the repository unset for local or portable builds.
export const project=''
export const output='release'
if(project&&!/^[a-z0-9-]+\/[a-z0-9-]+$/i.test(project))throw Error('Expected GitHub owner/repository')
const [owner,repo]=project.split('/')
export const site=project?'https://'+owner.toLowerCase()+'.github.io/'+repo+'/':'https://sovyonok-3d.pages.dev/'
