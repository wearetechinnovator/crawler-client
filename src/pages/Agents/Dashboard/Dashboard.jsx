import Navbar from '@/components/agent/Navbar';
import Sidebar from '@/components/agent/Sidebar';
import React from 'react';

const AgentDashboard = () => {
	return (
		<>
			<div className="h-screen w-full bg-background text-on-background flex fixed">
				<Sidebar activeTab={'dashboard'} />
				<div className="content__body">
					<Navbar />
					<main>
						<section className='w-full'>
							<div>
								agent dashboard
							</div>
						</section>
					</main>
				</div>
			</div>
		</>
	)
}

export default AgentDashboard;